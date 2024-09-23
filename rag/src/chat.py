import json

from llama_index.core import (VectorStoreIndex, Document, get_response_synthesizer,
                              StorageContext)
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
#from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.vector_stores.qdrant import QdrantVectorStore
from llama_index.vector_stores.weaviate import WeaviateVectorStore
from qdrant_client.models import Distance

import config
from src.data_util import CustomPDFReader, collection_exists, print_collection_details, connect_to_db, \
    disconnect_from_db, get_weaviate_client, get_qdrant_client
from llama_index.core.vector_stores.types import VectorStoreQueryMode
#from qdrant_client.http import models as rest
#from llama_index.embeddings.fastembed import FastEmbedEmbedding
from llama_index.core import Settings

chat_engine = None
index = None

fill_db = True
delete_collection_first = True

Settings.embed_model = config.embed_model

def initialize():
    global chat_engine

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(token_limit=config.memory_token_limit)

    initialize_vector_store_index()

    retriever = VectorIndexRetriever(
        index=index,
        similarity_top_k=config.retriever_similarity_top_k,
        #similarity_key="distance",
        embed_model=config.embed_model,
        #alpha=0,
        vector_store_query_mode=VectorStoreQueryMode.HYBRID,
        enable_hybrid=True,
    )

    response_synthesizer = get_response_synthesizer()

    chat_engine = ContextChatEngine.from_defaults(
        llm=config.llm,
        retriever=retriever,
        response_synthesizer=response_synthesizer,
        memory=memory,
        system_prompt=config.system_prompt,
        #node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=config.similarity_cutoff)],
    )

    print(f"finished initializing chat engine")



def initialize_vector_store_index():
    global index

    #connect_to_db()
    #vector_store = WeaviateVectorStore(weaviate_client=get_weaviate_client(), index_name=config.collection_name)
    # get_qdrant_client().recreate_collection(
    #     collection_name=config.collection_name,
    #     vectors_config={
    #         "text-dense": rest.VectorParams(size=1536, distance=rest.Distance.COSINE),
    #         "text-dense-new": rest.VectorParams(size=1536, distance=rest.Distance.COSINE),
    #     },
    # )
    #get_qdrant_client().delete_collection(collection_name=config.collection_name)
    vector_store = QdrantVectorStore(client=get_qdrant_client(), collection_name=config.collection_name,
                                     distance=Distance.COSINE)
                                     #, enable_hybrid=True)
                                     #, enable_hybrid=True, prefer_grpc=False)
                                     #vector_size=1536, distance_metric=Distance.COSINE)

    if fill_db and delete_collection_first and collection_exists():
        # weaviate_client.collections.delete(config.collection_name)
        #print_collection_details()
        #vector_store.delete_index()
        #get_qdrant_client().delete_collection(config.collection_name)
        print(f"deleted existing collection: ",config.collection_name)
        #print_collection_details()

    if fill_db or not collection_exists():
        print(f"create vector store index from data sources")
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
    #print(get_weaviate_client().collections.get(config.collection_name))
    #print_collection_details()
    #disconnect_from_db()
    print(f"finished creating vector store index")


def chat_result_to_json_string(chat_result):
    try:
        response = json.dumps(chat_result.response, default=lambda o: o.__dict__)
        source_nodes = json.dumps(chat_result.source_nodes, default=lambda o: o.__dict__)
        merged = '{' + '"response":' + response + ',"source_nodes":' + source_nodes + '}'
        return merged
    except json.JSONDecodeError as e:
        print(f"Failed to decode JSON:", e)


def process_chat(content: str):
    if chat_engine is None:
        initialize()
    #connect_to_db()
    result = chat_engine.chat(content)
    #disconnect_from_db()
    return chat_result_to_json_string(result)


def reset_chat():
    if not chat_engine is None:
        chat_engine.reset()
