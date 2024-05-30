# RAG SYSTEM
# NEW: CONFIGURATION OF VECTOR-INDEX-RETRIEVER AND RETRIEVER-QUERY-ENGINE (RETRIEVER, RESPONSE-SYNTESIZER, POSTPROCESSOR)

#import logging
#import sys

#logging.basicConfig(stream=sys.stdout, level=logging.DEBUG)
#logging.basicConfig(stream=sys.stdout, level=logging.INFO)
#logging.getLogger().addHandler(logging.StreamHandler(stream=sys.stdout))

import os
os.environ["OPENAI_API_KEY"] = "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"

from llama_index.core import SimpleDirectoryReader
from llama_index.core import VectorStoreIndex, get_response_synthesizer
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.core.postprocessor import SimilarityPostprocessor

# simple callbach handler
import llama_index.core
llama_index.core.set_global_handler("simple")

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
#Response Synthesizer: generates a response from an LLM, using a user query and a given set of text chunks. The output of a response synthesizer is a Response object.

response_synthesizer = get_response_synthesizer()

query_engine = RetrieverQueryEngine(
    retriever=retriever,
    response_synthesizer=response_synthesizer,
    node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=0.2)],
)

#response = query_engine.query("What did the author do growing up?")
#print(response)

def dialogue_system(query, conversation_history, retriever):
    # Add current query to history
    full_query = " ".join(conversation_history + [query])
    print("***"+full_query+"***")
    #retrieved_doc = retriever.retrieve(full_query)
    #response = f"Based on your query, the best information I found is: \"{retrieved_doc[:150]}...\""
    response = retriever.query(full_query)
    conversation_history.append(query)
    conversation_history.append(str(response))
    return response
# Initialize conversation history
conversation_history = []

# Example interaction
print("Welcome to the RAG PDF Query System. Ask me any question based on the PDF content.")


while True:
    user_input = input("You: ")
    if user_input.lower() == 'quit':
        print("Exiting the system.")
        break
    #answer = dialogue_system(user_input, conversation_history, retriever)
    answer = dialogue_system(user_input, conversation_history, query_engine)
    print("System:", answer)