import json

from llama_index.core import (VectorStoreIndex, get_response_synthesizer, StorageContext)
from llama_index.core.base.llms.types import ChatMessage
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer

import config
from util.database_util import (collection_exists, print_collection_details,
                                get_vector_store, connect_db, disconnect_db, delete_collection_by_name, create_client,
                                get_retriever, get_node_postprocessors)
from util.document_util import get_documents_from_directory
from llama_index.core.node_parser import SentenceSplitter

chat_engine = None
index = None


def initialize_chat_engine(chat_history):
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(token_limit=config.memory_token_limit, chat_history=chat_history)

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
    exists = collection_exists()
    vector_store = get_vector_store()

    if exists and config.fill_db_from_scratch:
        vector_store = delete_collection_by_name(config.collection_name)
        exists = collection_exists()

    if not exists:
        print(f"create vector store index from data sources, collection:",config.collection_name)
        documents = get_documents_from_directory(config.data_directory)
        storage_context = StorageContext.from_defaults(vector_store=vector_store)
        transformations=[SentenceSplitter(chunk_size=config.chunk_size, chunk_overlap=config.chunk_overlap)]
        index = VectorStoreIndex.from_documents(documents, storage_context=storage_context,
                                                embed_model=config.embed_model, show_progress=True,
                                                transformations=transformations)
    elif config.update_db:
        print(f"updating vector store index from data sources, collection:",config.collection_name)
        documents = get_documents_from_directory(config.data_directory)
        transformations=[SentenceSplitter(chunk_size=config.chunk_size, chunk_overlap=config.chunk_overlap)]
        index = VectorStoreIndex.from_vector_store(vector_store=vector_store, embed_model=config.embed_model)
        for doc in documents:
            index.update(doc, show_progress=True, transformations=transformations)
    else:
        print(f"loading vector store index from vector store, collection:",config.collection_name)
        index = VectorStoreIndex.from_vector_store(vector_store=vector_store, embed_model=config.embed_model)
    print_collection_details()
    disconnect_db()
    print(f"finished creating vector store index")


def chat_result_to_json_string(chat_result):
    try:
        response = json.dumps(chat_result.response, default=lambda o: o.__dict__)
        source_nodes = json.dumps(chat_result.source_nodes, default=lambda o: o.__dict__)
        merged = '{' + '"response":' + response + ',"source_nodes":' + source_nodes + '}'
        return merged
    except json.JSONDecodeError as e:
        print(f"Failed to decode JSON:", e)


async def process_chat(request_body: dict):
    question = request_body.get("question", "")
    context = request_body.get("context", [])
    chat_history = []
    for exchange in context:
        chat_history.append(ChatMessage(role="user", content=exchange.get("question")))
        chat_history.append(ChatMessage(role="assistant", content=exchange.get("answer")))

    initialize_chat_engine(chat_history)

    connect_db()
    result = await chat_engine.achat(message=question)
    disconnect_db()

    return chat_result_to_json_string(result)