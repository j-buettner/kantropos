import json
from fileinput import filename

from llama_index.core import (VectorStoreIndex, Document, get_response_synthesizer,
                              StorageContext)
from llama_index.core.chat_engine import ContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
#from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.retrievers import VectorIndexRetriever, QueryFusionRetriever
from llama_index.vector_stores.weaviate import WeaviateVectorStore
from weaviate.gql.get import HybridFusion

import config
from src.data_util import CustomPDFReader, collection_exists, print_collection_details, connect_to_db, \
    disconnect_from_db, get_weaviate_client, get_documents_from_directory
from llama_index.core.vector_stores.types import VectorStoreQueryMode

chat_engine = None
index = None

fill_db_from_scratch = False
update_db = True


def initialize():
    global chat_engine
    global retriever

    print(f"initializing chat engine")

    memory = ChatMemoryBuffer.from_defaults(token_limit=config.memory_token_limit)

    initialize_vector_store_index()

    retriever = VectorIndexRetriever(
        index=index,
        similarity_top_k=config.retriever_similarity_top_k,
        #sparse_top_k=config.retriever_similarity_top_k,
        #similarity_key="cosine",
        embed_model=config.embed_model,
        #alpha=0,# keyword search
        #alpha=1,# vector similarity
        # vector_store_query_mode=VectorStoreQueryMode.HYBRID,
        # fusion_type = HybridFusion.RANKED,
        vector_store_kwargs={
            "metric": "cosine",
        #     #"fusion_type": HybridFusion.RANKED,
        #     #"similarity_key": "distance"
        #     "fusion_type": "ranked",
        #     "vector_type": "cosine",
        #     "distance_metric": "cosine"
         },
        # fusion_type = "rankedFusion",
        # vector_type = "cosine",
        # distance_type = "cosine",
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
    global vector_store

    connect_to_db()
    exists = collection_exists()
    vector_store = WeaviateVectorStore(weaviate_client=get_weaviate_client(), index_name=config.collection_name)
        #, similarity_key="cosine"
        #, by_id= True)

    if exists and fill_db_from_scratch:
        print(f"deleted existing collection: ",config.collection_name)
        vector_store.delete_index()
        exists = False

    if not exists:
        print(f"create vector store index from data sources, collection: ",config.collection_name)
        documents = get_documents_from_directory(config.data_directory)
        storage_context = StorageContext.from_defaults(vector_store=vector_store)
        index = VectorStoreIndex.from_documents(documents, storage_context=storage_context, embed_model=config.embed_model, show_progress=True)
    elif update_db:
        print(f"updating vector store index from data sources, collection: ",config.collection_name)
        documents = get_documents_from_directory(config.data_directory)
        index = VectorStoreIndex.from_vector_store(vector_store)
        for doc in documents:
            index.update(doc)
    else:
        print(f"loading vector store index from vector store, collection: ",config.collection_name)
        index = VectorStoreIndex.from_vector_store(vector_store)
    print_collection_details()
    disconnect_from_db()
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
    connect_to_db()

    # response = retriever.retrieve(content)
    # print(response)
    #for item in response:
    #    print(item["node"]["id_"], item["score"])
    #vector_store.similarity_search(content, k=10)

    result = chat_engine.chat(content)
    disconnect_from_db()
    return chat_result_to_json_string(result)


def reset_chat():
    if not chat_engine is None:
        chat_engine.reset()
