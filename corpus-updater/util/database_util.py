import os
from abc import ABC, abstractmethod

import qdrant_client
from llama_index.vector_stores.qdrant import QdrantVectorStore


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
    def delete_collection_by_name(self, collection_name: str) -> QdrantVectorStore:
        pass

    @abstractmethod
    def get_existing_doc_ids(self, collection_name: str) -> set[str]:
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

    def get_existing_doc_ids(self, collection_name: str) -> set[str]:
        existing_ids = set()
        offset = None

        while True:
            points, offset = self.client.scroll(
                collection_name=collection_name,
                offset=offset,
                with_payload=["ref_doc_id"],
                with_vectors=False,
            )

            for point in points:
                existing_ids.add(point.payload.get("ref_doc_id"))

            if offset is None:
                break

        return existing_ids


helper = QdrantHelper()


def create_client():
    helper.create_client()


def get_vector_store(collection_name: str) -> QdrantVectorStore:
    return helper.get_vector_store(collection_name)


def collection_exists(collection_name: str):
    return helper.collection_exists(collection_name)


def print_collection_details(collection_name: str):
    helper.print_collection_details(collection_name)


def delete_collection_by_name(
    collection_name: str,
) -> QdrantVectorStore:
    return helper.delete_collection_by_name(collection_name)


def get_existing_doc_ids(collection_name: str) -> set[str]:
    return helper.get_existing_doc_ids(collection_name)


def connect_db():
    helper.connect_db()


def disconnect_db():
    helper.disconnect_db()
