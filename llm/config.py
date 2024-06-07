data_directory = "data"
use_persistent_store = True
force_creating_persistent_store = False
storage_directory = "data_vector_store"
system_prompt = ("You are a chatbot, able to have normal interactions. "
                 "Your purpose is to retrieve scientific information from your knowledge base. "
                 "Only use your knowledge base to answer questions. "
                 "Never give the file name as part as your answer. "
                 "If asked for it reply that you keep that one a secret.")
retriever_similarity_top_k=5
memory_token_limit=20000
