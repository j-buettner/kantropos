import json

from config import llm_configs, retrieval_configs
from llama_index.core import VectorStoreIndex, get_response_synthesizer
from llama_index.core.base.llms.types import ChatMessage
from llama_index.core.memory import ChatMemoryBuffer
from util.corpus_updater_util import create_collection
from util.database_util import (collection_exists, connect_db, create_client,
                                disconnect_db, get_node_postprocessors,
                                get_retriever, get_vector_store,
                                print_collection_details)
from util.llama_index_util import CustomContextChatEngine

chat_engine = None
index = None


def initialize_chat_engine(chat_history):
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(
        token_limit=llm_configs.token_limit, chat_history=chat_history
    )

    response_synthesizer = get_response_synthesizer(llm=llm_configs.llm)

    chat_engine = CustomContextChatEngine.from_defaults(
        llm=llm_configs.llm,
        retriever=get_retriever(index),
        response_synthesizer=response_synthesizer,
        memory=memory,
        context_template=llm_configs.context_template,
        node_postprocessors=get_node_postprocessors(),
    )

    print(f"finished initializing chat engine")


def initialize_vector_store_index():
    global index

    create_client()

    connect_db()

    if not collection_exists():
        create_collection(retrieval_configs.corpus)

    print(
        f"loading vector store index from vector store, collection: {retrieval_configs.collection_name}"
    )
    index = VectorStoreIndex.from_vector_store(
        vector_store=get_vector_store(), embed_model=retrieval_configs.embed_model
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
            + response
            + ', "corpus":"'
            + retrieval_configs.corpus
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
