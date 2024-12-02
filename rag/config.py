import os
import re
from llama_index.llms.openai import OpenAI
from llama_index.llms.ollama import Ollama
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding

data_directory = os.getenv("DATA_DIRECTORY", "data")
collection_name_prefix = "Collection_" + data_directory

# ollama url
ollama_base_url=os.getenv("OLLAMA_BASE_URL", "http://host.docker.internal:11434")

# embed model
embed_model_name = os.getenv("EMBED_MODEL", "OpenAIEmbedding")
chunk_size = int(os.getenv("CHUNK_SIZE", 1024))
chunk_overlap = int(os.getenv("CHUNK_OVERLAP", 200))
embed_batch_size = int(os.getenv("EMBED_BATCH_SIZE", 10))
similarity_cutoff = float(os.getenv("RETRIEVER_SIMILARITY_CUTOFF", 0.8))
retriever_similarity_top_k = int(os.getenv("RETRIEVER_SIMILARITY_TOP_K", 4))

# llm
llm_model_name = os.getenv("LLM", "gpt-3.5-turbo")
context_window_size = int(os.getenv("LLM_CONTEXT_WINDOW_SIZE", 60000))
memory_token_limit = int(context_window_size * 0.75)

# llm system prompt (context prompt template)
default_context_prompt_template = """
      You are a highly intelligent and accurate information retrieval assistant. Generate responses based on 
      information you are given only, without using external knowledge or assumptions.
      Use dialogue history for context and coherence, and to summarize or refer to previous parts of the conversation 
      when needed.
      {context_str}
      Instruction: Based on the above documents, provide a detailed answer for the user question below.
      Answer "I don't know the answer." if not present in the provided documents.
      """
context_prompt_template = os.getenv("CONTEXT_PROMPT_TEMPLATE", default_context_prompt_template)

# if True: delete the collection in the database, re-embed all documents
fill_db_from_scratch = False

# if True: update an existing collection in the database (new documents will be added to the collection,
# but deleted documents will be not removed from it, in the future the corpus updater will take care of that)
update_db = False


llm_request_timeout = float(os.getenv("LLM_REQUEST_TIMEOUT", 300.0))

if llm_model_name == "gpt-3.5-turbo":
    llm = OpenAI(model="gpt-3.5-turbo", context_window=context_window_size)
else:
    llm = Ollama(model=llm_model_name, request_timeout=llm_request_timeout, base_url=ollama_base_url,
                 context_window=context_window_size)

if embed_model_name == "OpenAIEmbedding":
    embed_model = OpenAIEmbedding()
else:
    embed_model = OllamaEmbedding(model_name=embed_model_name, base_url=ollama_base_url)

collection_name_postfix =  re.sub(r"[/:]", "-", embed_model_name)
collection_name = collection_name_prefix + "_embedding_"+collection_name_postfix

print(f"configuration: embed_model={embed_model.model_name}; similarity_cutoff={similarity_cutoff}; "
      f"embed_batch_size={embed_batch_size}; chunk_size={chunk_size}; chunk_overlap={chunk_overlap}; "
      f"collection_name={collection_name}; "
      f"ollama_base_url={ollama_base_url}; data_directory={data_directory}; "
      f"llm={llm.model}; context window size={context_window_size}; memory token limit={memory_token_limit}; "
      f"retriever_similarity_top_k={retriever_similarity_top_k}; ollama_base_url={ollama_base_url}; ")
print(f"context_prompt_template:{context_prompt_template}")