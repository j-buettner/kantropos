from llama_index.core.memory import ChatMemoryBuffer
from llama_index.core import SimpleDirectoryReader, VectorStoreIndex
from llama_index.core.postprocessor import SimilarityPostprocessor

def initialize():
    global memory, index, chat_engine
    memory = ChatMemoryBuffer.from_defaults(token_limit=15000)
    documents = SimpleDirectoryReader("data").load_data()
    index = VectorStoreIndex.from_documents(documents)
    index.storage_context.persist()
    chat_engine = index.as_chat_engine(
        chat_mode="context",
        memory=memory,
        node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=0.2)],
        system_prompt=("You are a chatbot, able to have normal interactions. Your purpose is to retrieve scientific information from a database."),
    )


def process_chat(content: str):

    if not 'index' in globals():
        initialize()

    response = chat_engine.chat(content)
    result = response.response
    return result

def reset_chat():
    if 'chat_engine' in globals():
        chat_engine.reset()