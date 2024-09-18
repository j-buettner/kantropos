import json

from llama_index.core import (VectorStoreIndex, Document, get_response_synthesizer,
                              StorageContext)
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.vector_stores.weaviate import WeaviateVectorStore
import weaviate
import config
from config import collection_name_prefix
from src.data_util import CustomPDFReader

chat_engine = None
index = None

fill_db = False
delete_collection_first = False

weaviate_client = None

def initialize():
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(token_limit=config.memory_token_limit)

    initialize_vector_store_index()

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

def connect_to_db():
    global weaviate_client
    if weaviate_client is None:
        # consider using parameter skip_init_checks to allow faster db connections
        weaviate_client = weaviate.connect_to_local(
            host="weaviate",
            port=8081,
            grpc_port=50051,
        )
    else:
        weaviate_client.connect()
    if weaviate_client.is_ready():
        print(f"databank connection established")
    else:
        print(f"databank connection could not be established")

def disconnect_from_db():
    global weaviate_client
    if weaviate_client.is_ready():
        weaviate_client.close()
        print(f"databank connection terminated")
    else:
        print(f"no existing databank connection")

def initialize_vector_store_index():
    global index
    global weaviate_client

    connect_to_db()

    vector_store = WeaviateVectorStore(weaviate_client=weaviate_client, index_name=config.collection_name)

    if fill_db or not weaviate_client.collections.exists(collection_name_prefix):
        print(f"create vector store index from data sources")
        if delete_collection_first and weaviate_client.collections.exists(config.collection_name):
            weaviate_client.collections.delete(config.collection_name)
            print(f"deleted existing collection: ",config.collection_name)
        custom_reader = CustomPDFReader(input_dir=config.data_directory)
        raw_documents = custom_reader.load_data()
        documents = []
        for i, doc in enumerate(raw_documents):
            documents.append(Document(text=doc["text"], metadata=doc["metadata"], doc_id=f"doc_{i + 1}"))
        storage_context = StorageContext.from_defaults(vector_store=vector_store)
        index = VectorStoreIndex.from_documents(documents, storage_context=storage_context, embed_model=config.embed_model, show_progress=True)
    else:
        print(f"loading vector store index from vector store (database collection)")
        index = VectorStoreIndex.from_vector_store(vector_store)

    disconnect_from_db()

    print(f"finished creating vector store index")


def chat_result_to_json_string(chat_result):
    try:
        response = json.dumps(chat_result.response, default=lambda o: o.__dict__)
        source_nodes = json.dumps(chat_result.source_nodes, default=lambda o: o.__dict__)
        merged = '{' + '"response":' + response + ',"source_nodes":' + source_nodes + '}'
        return merged
    except json.JSONDecodeError as e:
        print("Failed to decode JSON:", e)


def process_chat(content: str):
    global chat_engine

    if chat_engine is None:
        initialize()
    connect_to_db()
    result = chat_engine.chat(content)
    disconnect_from_db()
    return chat_result_to_json_string(result)


def reset_chat():
    global chat_engine

    if not chat_engine is None:
        chat_engine.reset()
