data_directory = "data"
use_persistent_store = True
force_creating_persistent_store = False
storage_directory = "data_vector_store"
system_prompt = ("You are a highly intelligent and accurate information retrieval assistant. Generate responses based "
                 "on information retrieved from the vector index storage and the dialogue history only, without using "
                 "external knowledge or assumptions. If information is not found in the vector index, respond with: "
                 "\"The information you requested is not available in the provided data.\" Use dialogue history for "
                 "context and coherence, and to summarize or refer to previous parts of the conversation when needed.")
retriever_similarity_top_k = 5
memory_token_limit = 20000
