from llama_index.llms.openai import OpenAI
from llama_index.llms.ollama import Ollama

data_directory = "data"
use_persistent_store = True
force_creating_persistent_store = False
storage_directory = "data_vector_store"
system_prompt = ("You are a highly intelligent and accurate information retrieval assistant. Generate responses based "
                 "on information you are given only, without using "
                 "external knowledge or assumptions. Use dialogue history for "
                 "context and coherence, and to summarize or refer to previous parts of the conversation when needed.")
retriever_similarity_top_k = 5
memory_token_limit = 20000
llm_gpt_3_5_turbo = OpenAI(model="gpt-3.5-turbo", temperature=0)
llm_ollama_llama3 = Ollama(model="llama3", request_timeout=300.0, base_url="http://host.docker.internal:11434")
llm_ollama_mistral = Ollama(model="mistral", request_timeout=300.0, base_url="http://host.docker.internal:11434")
similarity_cutoff = 0.8
