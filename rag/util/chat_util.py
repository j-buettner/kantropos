import json
import re
from typing import Optional, Tuple

from config import corpora_data, llm_configs, retrieval_configs, deep_search_configs
from llama_index.core import VectorStoreIndex, get_response_synthesizer
from llama_index.core.base.llms.types import ChatMessage
from llama_index.core.memory import ChatMemoryBuffer
from util.corpus_updater_util import create_collection
from util.database_util import (collection_exists, connect_db, create_client,
                                disconnect_db, get_node_postprocessors,
                                get_retriever, get_vector_store,
                                print_collection_details)
from util.llama_index_util import CustomContextChatEngine


def initialize_default_collection() -> None:
    create_client()

    connect_db()

    if not collection_exists(retrieval_configs.collection_name):
        create_collection(retrieval_configs.default_corpus, retrieval_configs.model_name)

    print(
        f"loading vector store index from vector store, collection: {retrieval_configs.collection_name}"
    )
    print_collection_details(retrieval_configs.collection_name)
    disconnect_db()


def initialize_chat_engine(
    corpus: str, chat_history: list[ChatMessage]
) -> CustomContextChatEngine:
    print(f"initializing vector store index")
    index = initialize_vector_store_index(corpus)
    print(f"finished initializing vector store index")
    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(
        token_limit=llm_configs.token_limit, chat_history=chat_history
    )

    response_synthesizer = get_response_synthesizer(llm=llm_configs.llm)

    context_template = (
        corpora_data.get(corpus, {})
        .get("prompts", {})
        .get(llm_configs.model, llm_configs.context_template)
    )

    chat_engine = CustomContextChatEngine.from_defaults(
        llm=llm_configs.llm,
        retriever=get_retriever(index),
        response_synthesizer=response_synthesizer,
        memory=memory,
        context_template=context_template,
        node_postprocessors=get_node_postprocessors(),
    )

    print(f"finished initializing chat engine")
    return chat_engine


def initialize_vector_store_index(corpus: str) -> VectorStoreIndex:
    create_client()

    connect_db()

    collection_name = f"Collection_{corpus}_embedding_{re.sub(r'[/:]', '-', retrieval_configs.model_name)}"
    if not collection_exists(collection_name):
        raise ValueError(
            f"Collection for corpus '{corpus}' and embed model '{retrieval_configs.model_name}' does not exist."
        )

    print(
        f"loading vector store index from vector store, collection: {collection_name}"
    )
    index = VectorStoreIndex.from_vector_store(
        vector_store=get_vector_store(collection_name),
        embed_model=retrieval_configs.embed_model,
    )
    disconnect_db()
    print(f"finished creating vector store index")
    return index


def chat_result_to_json_string(chat_result, corpus):
    try:
        response, thinking = remove_think_block(chat_result.response)
        source_nodes = json.dumps(
            chat_result.source_nodes, default=lambda o: o.__dict__
        )

        llm_config = {"model": llm_configs.model}
        if llm_configs.temperature:
            llm_config["temperature"] = llm_configs.temperature

        retrieval_config = {"model": retrieval_configs.model_name}
        if retrieval_configs.similarity_cutoff:
            retrieval_config["similarity_cutoff"] = retrieval_configs.similarity_cutoff
        if retrieval_configs.similarity_top_k:
            retrieval_config["similarity_top_k"] = retrieval_configs.similarity_top_k
        if retrieval_configs.postprocessor:
            retrieval_config["postprocessor"] = retrieval_configs.postprocessor
        merged = (
            "{"
            + '"response":'
            + json.dumps(response, default=lambda o: o.__dict__)
            + ', "thinking":'
            + json.dumps(thinking, default=lambda o: o.__dict__)
            + ', "corpus":"'
            + corpus
            + '", "source_nodes":'
            + source_nodes
            + ', "llm_config":'
            + json.dumps(llm_config)
            + ', "retrieval_config":'
            + json.dumps(retrieval_config)
            + "}"
        )
        print(merged)
        return merged
    except json.JSONDecodeError as e:
        print(f"Failed to decode JSON:", e)


async def process_chat(request_body: dict):
    question = request_body.get("question", "")
    corpus = request_body.get("corpus", retrieval_configs.default_corpus)
    context = request_body.get("context", [])
    chat_history = []
    for exchange in context:
        chat_history.append(ChatMessage(role="user", content=exchange.get("question")))
        chat_history.append(
            ChatMessage(role="assistant", content=exchange.get("answer"))
        )

        deep_search = exchange.get("deepSearch", {})
        follow_ups = deep_search.get("followUps", [])

        for follow_up in follow_ups:
            chat_history.append(
                ChatMessage(
                    role="user",
                    content=f"[DEEPSEARCH_FOLLOWUP_QUESTION]\n{follow_up.get('question')}",
                )
            )
            chat_history.append(
                ChatMessage(
                    role="assistant",
                    content=f"[DEEPSEARCH_FOLLOWUP_ANSWER]\n{follow_up.get('answer')}",
                )
            )

        synthesized_answer = deep_search.get("synthesizedAnswer")
        if synthesized_answer:
            chat_history.append(
                ChatMessage(role="user", content="[SYNTHESIZE_DEEPSEARCH]")
            )
            chat_history.append(
                ChatMessage(
                    role="assistant",
                    content=f"[DEEPSEARCH_SYNTHESIZED_ANSWER]\n{synthesized_answer}",
                )
            )

    chat_engine = initialize_chat_engine(corpus, chat_history)

    connect_db()
    result = await chat_engine.achat(message=question)
    disconnect_db()

    return chat_result_to_json_string(result, corpus)

async def generate_follow_up_questions(request_body: dict):
    question = request_body.get("question", "")
    answer = request_body.get("answer", "")
    context_summary = request_body.get("context_summary", "")
    query = deep_search_configs.generate_questions_prompt.format(initial_query=question, initial_answer=answer, context_text=context_summary, max_questions=deep_search_configs.max_questions)

    result = await deep_search_configs.llm.acomplete(query)
    return result

def parse_follow_up_questions(response: str) -> list[dict[str, str]]:
    cleaned_text = remove_think_block(response)[0]
    json_start = cleaned_text.find('[')
    json_end = cleaned_text.rfind(']') + 1

    if 0 <= json_start < json_end:
        json_text = cleaned_text[json_start:json_end]
        try:
            result = json.loads(json_text)
            print(f"Type: {type(result)}")
        except json.JSONDecodeError as e:
            print(f"Failed to parse JSON from agent response: {response}")
            return []
    else:
        print(f"No valid JSON found in response: {response}")
        return []

    return extract_follow_up_questions(response, result)

def extract_follow_up_questions(response: str, potential_questions: list[dict[str, str]]) -> list[dict[str, str]]:
    if not isinstance(potential_questions, list):
        print(f"Questions field is not a list: {response}")
        return []

    valid_questions = []
    for question in potential_questions[:deep_search_configs.max_questions]:
        print(
            f"Debug - question object: {question}, isinstance(question, dict): {isinstance(question, dict)}, 'question' in question: {'question' in question if isinstance(question, dict) else 'N/A'}, 'justification' in question: {'justification' in question if isinstance(question, dict) else 'N/A'}")
        if isinstance(question, dict) and 'question' in question and 'justification' in question:
                valid_questions.append({
                    'question': str(question['question']),
                    'justification': str(question['justification'])
                })

    print(f"Generated {len(valid_questions)} valid follow-up questions")
    return valid_questions


def remove_think_block(full_response: str) -> Tuple[str, Optional[str]]:
    response = full_response
    thinking = None
    match = re.search(r"<think>(.*?)</think>\s*", full_response, flags=re.DOTALL)
    if match:
        thinking = match.group(1).strip()
        response = response.replace(match.group(), "").strip()
    return response, thinking


async def synthesize_final_answer(request_body: dict):
    question = request_body.get("question", "")
    answer = request_body.get("answer", "")
    follow_up = request_body.get("followUp", "")
    query = deep_search_configs.synthesis_prompt.format(original_query=question, original_answer=answer, follow_up_section=follow_up)

    result = await deep_search_configs.llm.acomplete(query)
    return result