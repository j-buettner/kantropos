from llama_index.llms.openai import OpenAI
from llama_index.llms.ollama import Ollama
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding

data_directory = "data"
use_persistent_store = True
force_creating_persistent_store = False
system_prompt = ("You are a highly intelligent and accurate information retrieval assistant. Generate responses based "
                 "on information you are given only, without using "
                 "external knowledge or assumptions. Use dialogue history for "
                 "context and coherence, and to summarize or refer to previous parts of the conversation when needed.")
retriever_similarity_top_k = 5
memory_token_limit = 20000

llm = 1
embed_model = 1

match llm:
    case 1:
        llm = OpenAI(model="gpt-3.5-turbo")
    case 2:
        llm = OpenAI(model="gpt-3.5-turbo", temperature=0)
    case 3:
        llm = Ollama(model="llama3", request_timeout=300.0, base_url="http://host.docker.internal:11434")
    case 4:
        llm = Ollama(model="mistral", request_timeout=300.0, base_url="http://host.docker.internal:11434")
    case 5:
        llm = Ollama(model="geacop", request_timeout=300.0, base_url="http://host.docker.internal:11434")
    case _: llm = OpenAI(model="gpt-3.5-turbo")

match embed_model:
    case 1:
        embed_model = OpenAIEmbedding()
        similarity_cutoff = 0.8
        storage_directory = "data_vector_store_embedding_1"
    case 2:
        embed_model = OpenAIEmbedding(embed_batch_size=10)
        similarity_cutoff = 0.8
        storage_directory = "data_vector_store_embedding_2"
    case 3:
        embed_model = OllamaEmbedding(model_name="mxbai-embed-large", base_url="http://host.docker.internal:11434")
        similarity_cutoff = 0.7
        storage_directory = "data_vector_store_embedding_3"
    case 4:
        embed_model = OllamaEmbedding(model_name="nomic-embed-text", base_url="http://host.docker.internal:11434")
        similarity_cutoff = 0.7
        storage_directory = "data_vector_store_embedding_4"
    case 5:
        embed_model = OllamaEmbedding(model_name="jina/jina-embeddings-v2-base-de", base_url="http://host.docker.internal:11434")
        similarity_cutoff = 0.4
        storage_directory = "data_vector_store_embedding_5"
    case _:
        embed_model = OpenAIEmbedding()
        similarity_cutoff = 0.8
        storage_directory = "data_vector_store_embedding_1"
