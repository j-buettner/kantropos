import json

import config
from llama_index.core import VectorStoreIndex, get_response_synthesizer
from llama_index.core.base.llms.types import ChatMessage
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
from util.corpus_updater_util import create_collection
from util.database_util import (collection_exists, connect_db, create_client,
                                disconnect_db, get_node_postprocessors,
                                get_retriever, get_vector_store,
                                print_collection_details)

chat_engine = None
index = None


def initialize_chat_engine(chat_history):
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(
        token_limit=config.memory_token_limit, chat_history=chat_history
    )

    response_synthesizer = get_response_synthesizer(llm=config.llm)

    chat_engine = ContextChatEngine.from_defaults(
        llm=config.llm,
        retriever=get_retriever(index),
        response_synthesizer=response_synthesizer,
        memory=memory,
        context_template=config.context_prompt_template,
        node_postprocessors=get_node_postprocessors(),
    )

    print(f"finished initializing chat engine")


def initialize_vector_store_index():
    global index

    create_client()

    connect_db()

    if config.fill_db_from_scratch or not collection_exists():
        create_collection(config.data_directory)

    print(
        f"loading vector store index from vector store, collection: {config.collection_name}"
    )
    index = VectorStoreIndex.from_vector_store(
        vector_store=get_vector_store(), embed_model=config.embed_model
    )
    print_collection_details()
    disconnect_db()
    print(f"finished creating vector store index")


def chat_result_to_json_string(chat_result):
    try:
        response = json.dumps(chat_result.response, default=lambda o: o.__dict__)
        source_nodes = json.dumps(
            chat_result.source_nodes, default=lambda o: o.__dict__
        )
        merged = (
            "{"
            + '"response":'
            + response
            + ', "corpus":"'
            + config.data_directory
            + '", "source_nodes":'
            + source_nodes
            + "}"
        )
        return merged
    except json.JSONDecodeError as e:
        print(f"Failed to decode JSON:", e)


async def process_chat(request_body: dict):
    question = request_body.get("question", "")
    context = request_body.get("context", [])
    chat_history = []
    for exchange in context:
        chat_history.append(ChatMessage(role="user", content=exchange.get("question")))
        chat_history.append(
            ChatMessage(role="assistant", content=exchange.get("answer"))
        )

    initialize_chat_engine(chat_history)

    connect_db()
    result = await chat_engine.achat(message=question)
    disconnect_db()

    return chat_result_to_json_string(result)
