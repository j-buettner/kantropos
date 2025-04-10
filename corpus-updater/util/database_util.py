import os
from abc import ABC, abstractmethod

import qdrant_client
import weaviate
from llama_index.vector_stores.qdrant import QdrantVectorStore
from llama_index.vector_stores.weaviate import WeaviateVectorStore


class ClientHelper(ABC):
    client = None
    vector_store = None

    @abstractmethod
    def create_client(self):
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
    def delete_collection_by_name(
        self, collection_name: str
    ) -> WeaviateVectorStore | QdrantVectorStore:
        pass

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

    def get_vector_store(self, collection_name: str) -> QdrantVectorStore:
        if not (self.vector_store is None):
            return self.vector_store
        else:
            self.vector_store = QdrantVectorStore(
                client=self.client, collection_name=collection_name
            )
        return self.vector_store

    def collection_exists(self, collection_name: str):
        return self.client.collection_exists(collection_name)

    def print_collection_details(self, collection_name: str):
        if self.client and self.collection_exists(collection_name):
            collection = self.client.get_collection(collection_name)
            print(f"objects in collection: {collection.points_count}")
            print(f"collection configuration: {collection.config}")
        else:
            print(f"collection does not exist")

    def delete_collection_by_name(self, collection_name: str) -> QdrantVectorStore:
        print(f"deleted existing collection:", collection_name)
        self.client.delete_collection(collection_name)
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

    def delete_collection_by_name(self, collection_name: str) -> WeaviateVectorStore:
        print(f"deleted existing collection: {collection_name}")
        self.get_vector_store(collection_name).delete_index()
        return self.vector_store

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


def create_client():
    helper.create_client()


def get_vector_store(collection_name: str) -> WeaviateVectorStore | QdrantVectorStore:
    return helper.get_vector_store(collection_name)


def collection_exists(collection_name: str):
    return helper.collection_exists(collection_name)


def print_collection_details(collection_name: str):
    helper.print_collection_details(collection_name)


def delete_collection_by_name(
    collection_name: str,
) -> WeaviateVectorStore | QdrantVectorStore:
    return helper.delete_collection_by_name(collection_name)


def connect_db():
    helper.connect_db()


def disconnect_db():
    helper.disconnect_db()
