import os
from llama_index.llms.openai import OpenAI
from llama_index.llms.ollama import Ollama
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding

data_directory = "data"
collection_name_prefix = "Collection_" + data_directory

# chat engine parameter
system_prompt = ("You are a highly intelligent and accurate information retrieval assistant. Generate responses based "
                 "on information you are given only, without using "
                 "external knowledge or assumptions. Use dialogue history for "
                 "context and coherence, and to summarize or refer to previous parts of the conversation when needed.")
retriever_similarity_top_k = 10
memory_token_limit = 20000

# ollama url
ollama_base_url=os.getenv("OLLAMA_BASE_URL", "http://host.docker.internal:11434")

# if True: delete the collection in the database, re-embed all documents
fill_db_from_scratch = False

# if True: update an existing collection in the database (new documents will be added to the collection,
# but deleted documents will be not removed from it, in the future the corpus updater will take care of that)
update_db = False

# choose embed model and llm
llm = int(os.getenv("LLM", 1))
embed_model = int(os.getenv("EMBED_MODEL", 1))

match llm:
    case 1:
        llm = OpenAI(model="gpt-3.5-turbo")
    case 2:
        llm = OpenAI(model="gpt-3.5-turbo", temperature=0)
    case 3:
        llm = Ollama(model="llama3", request_timeout=300.0, base_url=ollama_base_url)
    case 4:
        llm = Ollama(model="mistral", request_timeout=300.0, base_url=ollama_base_url)
    case 5:
        llm = Ollama(model="geacop", request_timeout=300.0, base_url=ollama_base_url)
    case 6:
        llm = Ollama(model="llama3.2-vision:11b", request_timeout=300.0, base_url=ollama_base_url)
    case _: llm = OpenAI(model="gpt-3.5-turbo")

match embed_model:
    case 1:
        embed_model = OpenAIEmbedding()
        similarity_cutoff = 0.8
        collection_name = collection_name_prefix + "_embedding_1"
    case 2:
        embed_model = OpenAIEmbedding(embed_batch_size=10)
        similarity_cutoff = 0.8
        collection_name = collection_name_prefix + "_embedding_2"
    case 3:
        embed_model = OllamaEmbedding(model_name="mxbai-embed-large", base_url=ollama_base_url)
        similarity_cutoff = 0.7
        collection_name = collection_name_prefix + "_embedding_3"
    case 4:
        embed_model = OllamaEmbedding(model_name="nomic-embed-text", base_url=ollama_base_url)
        similarity_cutoff = 0.7
        collection_name = collection_name_prefix + "_embedding_4"
    case 5:
        embed_model = OllamaEmbedding(model_name="jina/jina-embeddings-v2-base-de", base_url=ollama_base_url)
        similarity_cutoff = 0.4
        collection_name = collection_name_prefix + "_embedding_5"
    case _:
        embed_model = OpenAIEmbedding()
        similarity_cutoff = 0.8
        collection_name = collection_name_prefix + "_embedding_1"