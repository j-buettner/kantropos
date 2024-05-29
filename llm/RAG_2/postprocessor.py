# RAG SYSTEM
# NEW: CONFIGURATION OF VECTOR-INDEX-RETRIEVER AND RETRIEVER-QUERY-ENGINE (RETRIEVER, RESPONSE-SYNTESIZER, POSTPROCESSOR)

#import logging
#import sys

#logging.basicConfig(stream=sys.stdout, level=logging.DEBUG)
#logging.basicConfig(stream=sys.stdout, level=logging.INFO)
#logging.getLogger().addHandler(logging.StreamHandler(stream=sys.stdout))

from llama_index.core import SimpleDirectoryReader
from llama_index.core import VectorStoreIndex, get_response_synthesizer
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.core.postprocessor import SimilarityPostprocessor

# simple callbach handler
import llama_index.core
llama_index.core.set_global_handler("simple")


def process_query(name: str):
    # LOADING (INGESTION):
    documents = SimpleDirectoryReader("data").load_data()

    # INDEXING
    # Vector stores accept a list of Node objects and build an index from them
    index = VectorStoreIndex.from_documents(
        documents,
    )

    # STORING
    index.storage_context.persist()

    # QUERING.
    # retriever: https://docs.llamaindex.ai/en/stable/api_reference/retrievers/vector/
    retriever = VectorIndexRetriever(
        index=index,
        similarity_top_k=2,
    )
    # Response Synthesizer: generates a response from an LLM, using a user query and a given set of text chunks. The output of a response synthesizer is a Response object.

    response_synthesizer = get_response_synthesizer()

    query_engine = RetrieverQueryEngine(
        retriever=retriever,
        response_synthesizer=response_synthesizer,
        node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=0.2)],
    )

    # response = query_engine.query(f"What did the {name} do growing up?")
    response = query_engine.query(name)
    return response.response