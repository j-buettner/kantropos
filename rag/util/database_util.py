import importlib.util
import os
from abc import ABC, abstractmethod

import qdrant_client
import weaviate
from config import retrieval_configs
from llama_index.core import VectorStoreIndex
from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.retrievers import VectorIndexRetriever
from llama_index.core.vector_stores.types import VectorStoreQueryMode
from llama_index.vector_stores.qdrant import QdrantVectorStore
from llama_index.vector_stores.weaviate import WeaviateVectorStore
if importlib.util.find_spec("llama_index.postprocessor") is not None and \
        importlib.util.find_spec("llama_index.postprocessor.flag_embedding_reranker") is not None  and \
        importlib.util.find_spec("FlagEmbedding") is not None:
    from llama_index.postprocessor.flag_embedding_reranker import FlagEmbeddingReranker
    HAS_FLAG_EMBEDDING_RERANKER = True
else:
    HAS_FLAG_EMBEDDING_RERANKER = False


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
    def get_vector_store(self, collection_name: str):
        pass

    @abstractmethod
    def collection_exists(self, collection_name: str):
        pass

    @abstractmethod
    def print_collection_details(self, collection_name: str):
        pass

    @abstractmethod
    async def get_collections(self):
        pass

    def get_node_postprocessors(self):
        similarity = SimilarityPostprocessor(
            similarity_cutoff=retrieval_configs.similarity_cutoff
        )
        if retrieval_configs.postprocessor == "reranker":
            if not HAS_FLAG_EMBEDDING_RERANKER:
                raise ValueError(
                    f"llama_index.postprocessor.flag_embedding_reranker and/or FlagEmbedding is not installed. "
                    f"use similarity postprocessing instead or  "
                    f"make sure that the required libraries are installed.'"
                )
            reranker = FlagEmbeddingReranker(
                model="OpenSciLM/OpenScholar_Reranker",
                top_n=retrieval_configs.similarity_top_k,
                #use_fp16=True,
            )
            return [
                similarity,
                reranker
            ]
        else:
            return [
                similarity
            ]

    def connect_db(self):
        return

    def disconnect_db(self):
        return


class QdrantHelper(ClientHelper):
    def create_client(self):
        self.client = qdrant_client.QdrantClient(
            host="qdrant",
            port=6333,
            api_key=os.getenv("QDRANT__SERVICE__API_KEY"),
            https=False,
        )
        self.aclient = qdrant_client.AsyncQdrantClient(
            host="qdrant",
            port=6333,
            api_key=os.getenv("QDRANT__SERVICE__API_KEY"),
            https=False,
        )

    def get_retriever(self, index: VectorStoreIndex) -> VectorIndexRetriever | None:
        if retrieval_configs.postprocessor == "reranker":
            top_k = retrieval_configs.similarity_top_k * 10
        else:
            top_k = retrieval_configs.similarity_top_k
        return VectorIndexRetriever(
            index=index,
            similarity_top_k=top_k,
            embed_model=retrieval_configs.embed_model,
        )

    def get_vector_store(self, collection_name: str) -> QdrantVectorStore:
        return QdrantVectorStore(aclient=self.aclient, collection_name=collection_name)

    def collection_exists(self, collection_name: str):
        return self.client.collection_exists(collection_name)

    def print_collection_details(self, collection_name: str):
        if self.client and self.collection_exists(collection_name):
            collection = self.client.get_collection(collection_name)
            print(f"collection name: {collection_name}")
            print(f"objects in collection: {collection.points_count}")
            print(f"collection configuration: {collection.config}")
        else:
            print(f"collection does not exist")

    async def get_collections(self):
        result = await self.aclient.get_collections()
        return result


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

    def get_retriever(self, index: VectorStoreIndex) -> VectorIndexRetriever | None:
        if self.retriever is None:
            self.retriever = VectorIndexRetriever(
                index=index,
                similarity_top_k=retrieval_configs.similarity_top_k,
                embed_model=retrieval_configs.embed_model,
                alpha=1,  # alpha=0 keyword search, alpha=1 vector similarity
                vector_store_query_mode=VectorStoreQueryMode.HYBRID,
            )
        return self.retriever

    def get_vector_store(self, collection_name: str) -> WeaviateVectorStore:
        if not (self.vector_store is None):
            return self.vector_store
        else:
            self.vector_store = WeaviateVectorStore(
                weaviate_client=self.client, index_name=collection_name
            )
        return self.vector_store

    def collection_exists(self, collection_name: str):
        return self.client.collections.exists(collection_name)

    def print_collection_details(self, collection_name: str):
        if self.client and self.collection_exists(collection_name):
            collection = self.client.collections.get(collection_name)
            print(f"objects in collection: {len(collection)}")
        else:
            print(f"collection does not exist")

    def get_node_postprocessors(self):
        return []

    # only do that vor weaviate client
    # There is no connect function for qdrant. To open a qdrant connection a new QdrantClient has to be created.
    def connect_db(self):
        self.client.connect()
        if self.client.is_ready():
            print(f"database connection established")
        else:
            print(f"database connection could not be established")

    # only do that vor weaviate client, if qdrant connection is closed (client_qdrant.close()) the client has to
    # be recreated, because there is no connect or open connection function for qdrant client. And doing that the vector
    # store and index also have to be recreated.
    def disconnect_db(self):
        if self.client.is_ready():
            self.client.close()
            print(f"database connection terminated")
        else:
            print(f"no existing database connection")

    def get_collections(self):
        pass


helper = QdrantHelper()


def create_client():
    helper.create_client()


def get_retriever(index: VectorStoreIndex) -> VectorIndexRetriever | None:
    return helper.get_retriever(index)


def get_vector_store(collection_name: str) -> WeaviateVectorStore | QdrantVectorStore:
    return helper.get_vector_store(collection_name)


def collection_exists(collection_name: str):
    return helper.collection_exists(collection_name)


def print_collection_details(collection_name: str):
    helper.print_collection_details(collection_name)


def get_node_postprocessors():
    return helper.get_node_postprocessors()


def connect_db():
    helper.connect_db()


def disconnect_db():
    helper.disconnect_db()


async def get_collections():
    result = await helper.get_collections()
    return result
