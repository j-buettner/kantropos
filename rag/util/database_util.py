import os
from abc import ABC, abstractmethod
from llama_index.vector_stores.qdrant import QdrantVectorStore
from llama_index.vector_stores.weaviate import WeaviateVectorStore
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.core import VectorStoreIndex
from llama_index.core.vector_stores.types import VectorStoreQueryMode
from llama_index.core.postprocessor import SimilarityPostprocessor
import weaviate
import qdrant_client
import config

class ClientHelper(ABC):
    client = None
    aclient = None
    retriever = None
    vector_store = None

    @abstractmethod
    def create_client(self):
        pass

    @abstractmethod
    def get_retriever(self, index: VectorStoreIndex) -> VectorIndexRetriever:
        pass

    @abstractmethod
    def get_vector_store(self, collection_name:str):
        pass

    @abstractmethod
    def collection_exists(self, collection_name:str):
        pass

    @abstractmethod
    def print_collection_details(self, collection_name:str):
        pass

    @abstractmethod
    def delete_collection_by_name(self, collection_name: str) -> WeaviateVectorStore|QdrantVectorStore:
        pass

    def get_client(self):
        return self.client

    def get_aclient(self):
        return self.aclient

    def get_node_postprocessors(self):
        return [SimilarityPostprocessor(similarity_cutoff=config.similarity_cutoff)]

    def connect_db(self):
        return

    def disconnect_db(self):
        return

class QdrantHelper(ClientHelper):
    def create_client(self):
        self.client = qdrant_client.QdrantClient(
            host="qdrant",
            port=6333,
            api_key=os.getenv("QDRANT_API_KEY"),
            https=False
        )
        self.aclient = qdrant_client.AsyncQdrantClient(
            host="qdrant",
            port=6333,
            api_key=os.getenv("QDRANT_API_KEY"),
            https=False
        )

    def get_retriever(self, index: VectorStoreIndex) -> VectorIndexRetriever|None:
        if self.retriever is None:
            self.retriever = VectorIndexRetriever(
                index=index,
                similarity_top_k=config.retriever_similarity_top_k,
                embed_model=config.embed_model,
            )
        return self.retriever

    def get_vector_store(self, collection_name:str) -> QdrantVectorStore:
        if not (self.vector_store is None) :
            return self.vector_store
        else:
            self.vector_store = QdrantVectorStore(client=self.get_client(), aclient=self.get_aclient(), collection_name=collection_name)
        return self.vector_store

    def collection_exists(self, collection_name:str):
        return self.get_client().collection_exists(collection_name)

    def print_collection_details(self, collection_name:str):
        if self.client and self.collection_exists(collection_name):
            collection = self.client.get_collection(collection_name)
            print(f"objects in collection:",collection.points_count)
            print(f"collection configuration:",collection.config)
        else:
            print(f"collection does not exist")

    def delete_collection_by_name(self, collection_name: str) -> QdrantVectorStore:
        print(f"deleted existing collection:", collection_name)
        self.get_client().delete_collection(collection_name)
        self.vector_store = None
        return self.get_vector_store(collection_name)


class WeaviateHelper(ClientHelper):
    """
    Llamaindex currently doesn't support asynchronous Weaviate.
    """
    def create_client(self):
        # consider using parameter skip_init_checks to allow faster db connections
        self.client = weaviate.connect_to_local(
            host="weaviate",
            port=8081,
            grpc_port=50051,
        )

    def get_retriever(self, index: VectorStoreIndex) -> VectorIndexRetriever|None:
        if self.retriever is None:
            self.retriever = VectorIndexRetriever(
                index=index,
                similarity_top_k=config.retriever_similarity_top_k,
                embed_model=config.embed_model,
                alpha=1, #alpha=0 keyword search, alpha=1 vector similarity
                vector_store_query_mode=VectorStoreQueryMode.HYBRID,
            )
        return self.retriever

    def get_vector_store(self,collection_name:str) -> WeaviateVectorStore:
        if not (self.vector_store is None) :
            return self.vector_store
        else:
            self.vector_store = WeaviateVectorStore(weaviate_client=self.get_client(), index_name=collection_name)
        return self.vector_store

    def collection_exists(self, collection_name:str):
        return self.get_client().collections.exists(collection_name)

    def print_collection_details(self, collection_name:str):
        if self.client and self.collection_exists(collection_name):
            collection = self.client.collections.get(collection_name)
            print(f"objects in collection:",len(collection))
        else:
            print(f"collection does not exist")

    def delete_collection_by_name(self, collection_name: str) -> WeaviateVectorStore:
        print(f"deleted existing collection:", collection_name)
        self.get_vector_store(collection_name).delete_index()
        return self.vector_store

    def get_node_postprocessors(self):
        return []

    # only do that vor weaviate client
    # There is no connect function for qdrant. To open a qdrant connection a new QdrantClient has to be created.
    def connect_db(self):
        self.client.connect()
        if self.client.is_ready():
            print(f"databank connection established")
        else:
            print(f"databank connection could not be established")

    # only do that vor weaviate client, if qdrant connection is closed (client_qdrant.close()) the client has to
    # be recreated, because there is no connect or open connection function for qdrant client. And doing that the vector
    # store and index also have to be recreated.
    def disconnect_db(self):
        if self.client.is_ready():
            self.client.close()
            print(f"databank connection terminated")
        else:
            print(f"no existing databank connection")

helper = QdrantHelper()

def print_collection_details():
    helper.print_collection_details(config.collection_name)

def connect_db():
    helper.connect_db()

def disconnect_db():
    helper.disconnect_db()

def create_client():
    helper.create_client()

def get_retriever(index: VectorStoreIndex) -> VectorIndexRetriever|None:
    return helper.get_retriever(index)

def get_vector_store() -> WeaviateVectorStore|QdrantVectorStore:
    return helper.get_vector_store(config.collection_name)

def collection_exists():
    return helper.collection_exists(config.collection_name)

def delete_collection_by_name(collection_name: str) -> WeaviateVectorStore|QdrantVectorStore:
    return helper.delete_collection_by_name(collection_name)

def get_node_postprocessors():
    return helper.get_node_postprocessors()
