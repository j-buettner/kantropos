from typing import Any, Callable, Dict, List, Optional, Sequence

import llama_index.core.instrumentation as instrument
from llama_index.core import ChatPromptTemplate
from llama_index.core.base.llms.types import ChatMessage, MessageRole
from llama_index.core.base.response.schema import RESPONSE_TYPE
from llama_index.core.callbacks import (CallbackManager, CBEventType,
                                        EventPayload)
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.chat_engine.utils import get_prefix_messages_with_context
from llama_index.core.instrumentation.events.synthesis import (
    SynthesizeEndEvent, SynthesizeStartEvent)
from llama_index.core.llms import LLM
from llama_index.core.response_synthesizers import CompactAndRefine
from llama_index.core.response_synthesizers.base import QueryTextType
from llama_index.core.schema import MetadataMode, NodeWithScore, QueryBundle

dispatcher = instrument.get_dispatcher(__name__)


class CustomContextChatEngine(ContextChatEngine):

    def _get_response_synthesizer(
        self, chat_history: List[ChatMessage], streaming: bool = False
    ) -> CompactAndRefine:
        # Pull the system prompt from the prefix messages
        system_prompt = ""
        prefix_messages = self._prefix_messages
        if (
            len(self._prefix_messages) != 0
            and self._prefix_messages[0].role == MessageRole.SYSTEM
        ):
            system_prompt = str(self._prefix_messages[0].content)
            prefix_messages = self._prefix_messages[1:]

        # Get the messages for the QA and refine prompts
        qa_messages = get_prefix_messages_with_context(
            self._context_template,
            system_prompt,
            prefix_messages,
            chat_history,
            self._llm.metadata.system_role,
        )
        refine_messages = get_prefix_messages_with_context(
            self._context_refine_template,
            system_prompt,
            prefix_messages,
            chat_history,
            self._llm.metadata.system_role,
        )

        # Get the response synthesizer
        # return get_response_synthesizer
        return self.__get_response_synthesizer(
            self._llm,
            self.callback_manager,
            qa_messages,
            refine_messages,
            streaming,
            qa_function_mappings=self._context_template.function_mappings,
            refine_function_mappings=self._context_refine_template.function_mappings,
        )

    @staticmethod
    def __get_response_synthesizer(
        llm: LLM,
        callback_manager: CallbackManager,
        qa_messages: List[ChatMessage],
        refine_messages: List[ChatMessage],
        streaming: bool = False,
        qa_function_mappings: Optional[Dict[str, Callable]] = None,
        refine_function_mappings: Optional[Dict[str, Callable]] = None,
    ) -> CompactAndRefine:
        # return CompactAndRefine(
        return CustomCompactAndRefine(
            llm=llm,
            callback_manager=callback_manager,
            text_qa_template=ChatPromptTemplate.from_messages(
                qa_messages,
                function_mappings=qa_function_mappings,
            ),
            refine_template=ChatPromptTemplate.from_messages(
                refine_messages,
                function_mappings=refine_function_mappings,
            ),
            streaming=streaming,
        )


class CustomCompactAndRefine(CompactAndRefine):

    @dispatcher.span
    async def asynthesize(
        self,
        query: QueryTextType,
        nodes: List[NodeWithScore],
        additional_source_nodes: Optional[Sequence[NodeWithScore]] = None,
        **response_kwargs: Any,
    ) -> RESPONSE_TYPE:
        dispatcher.event(
            SynthesizeStartEvent(
                query=query,
            )
        )
        # if len(nodes) == 0:
        #     if self._streaming:
        #         empty_response_stream = AsyncStreamingResponse(
        #             response_gen=empty_response_agenerator()
        #         )
        #         dispatcher.event(
        #             SynthesizeEndEvent(
        #                 query=query,
        #                 response=empty_response_stream,
        #             )
        #         )
        #         return empty_response_stream
        #     else:
        #         empty_response = Response("Empty Response")
        #         dispatcher.event(
        #             SynthesizeEndEvent(
        #                 query=query,
        #                 response=empty_response,
        #             )
        #         )
        #         return empty_response

        if isinstance(query, str):
            query = QueryBundle(query_str=query)

        with self._callback_manager.event(
            CBEventType.SYNTHESIZE,
            payload={EventPayload.QUERY_STR: query.query_str},
        ) as event:
            response_str = await self.aget_response(
                query_str=query.query_str,
                text_chunks=[
                    n.node.get_content(metadata_mode=MetadataMode.LLM) for n in nodes
                ],
                **response_kwargs,
            )

            additional_source_nodes = additional_source_nodes or []
            source_nodes = list(nodes) + list(additional_source_nodes)

            response = self._prepare_response_output(response_str, source_nodes)

            event.on_end(payload={EventPayload.RESPONSE: response})

        dispatcher.event(
            SynthesizeEndEvent(
                query=query,
                response=response,
            )
        )
        return response
