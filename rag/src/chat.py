import json

from llama_index.core import (VectorStoreIndex, Document, get_response_synthesizer,
                              StorageContext, load_index_from_storage)
from llama_index.core.base.llms.types import ChatMessage
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.retrievers import VectorIndexRetriever

import config
from src.data_util import CustomPDFReader, directory_exists

chat_engine = None
index = None


def initialize_chat_engine(chat_history):
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(token_limit=config.memory_token_limit, chat_history=chat_history)

    retriever = VectorIndexRetriever(
        index=index,
        similarity_top_k=config.retriever_similarity_top_k,
        embed_model=config.embed_model,
    )

    response_synthesizer = get_response_synthesizer()

    chat_engine = ContextChatEngine.from_defaults(
        llm=config.llm,
        retriever=retriever,
        response_synthesizer=response_synthesizer,
        memory=memory,
        system_prompt=config.system_prompt,
        node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=config.similarity_cutoff)],
    )

    print(f"finished initializing chat engine")


def initialize_vector_store_index():
    global index

    if (not directory_exists(config.storage_directory) or not config.use_persistent_store
            or config.force_creating_persistent_store):
        print(f"creating vector store index from documents")
        custom_reader = CustomPDFReader(input_dir=config.data_directory)
        raw_documents = custom_reader.load_data()
        documents = []
        for i, doc in enumerate(raw_documents):
            documents.append(Document(text=doc["text"], metadata=doc["metadata"], doc_id=f"doc_{i + 1}"))
        print(f"Loaded {len(documents)} documents")
        print(f"starting embedding")
        index = VectorStoreIndex.from_documents(documents=documents, embed_model=config.embed_model, show_progress=True)
        index.storage_context.persist(persist_dir=config.storage_directory)
    else:
        print(f"creating vector store index from persistent store")
        storage_context = StorageContext.from_defaults(persist_dir=config.storage_directory)
        index = load_index_from_storage(storage_context)

    print(f"finished creating vector store index")


def chat_result_to_json_string(chat_result):
    try:
        response = json.dumps(chat_result.response, default=lambda o: o.__dict__)
        source_nodes = json.dumps(chat_result.source_nodes, default=lambda o: o.__dict__)
        merged = '{' + '"response":' + response + ',"source_nodes":' + source_nodes + '}'
        return merged
    except json.JSONDecodeError as e:
        print("Failed to decode JSON:", e)


def process_chat(request_body: dict):
    global index

    if index is None:
        initialize_vector_store_index()

    question = request_body.get("question", "")
    context = request_body.get("context", [])
    chat_history = []
    for exchange in context:
        chat_history.append(ChatMessage(role="user", content=exchange.get("question")))
        chat_history.append(ChatMessage(role="assistant", content=exchange.get("answer")))

    initialize_chat_engine(chat_history)

    result = chat_engine.chat(message=question)
    return chat_result_to_json_string(result)
