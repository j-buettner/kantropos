import os
import typing

import pymupdf
from llama_index.core import Document
from config import collection_name
import weaviate
from weaviate.util import generate_uuid5

weaviate_client = None

class CustomPDFReader():

    def __init__(self, input_dir):
        self.input_dir = input_dir

    def read_file(self, file_path):
        # Custom method to read a single PDF as one document
        pdf_document = pymupdf.open(file_path)
        full_text = ""

        for page_num in range(pdf_document.page_count):
            page = pdf_document.load_page(page_num)
            text = page.get_text()
            full_text += text

        return full_text

    def load_data(self, **kwargs):
        documents = []
        for filename in os.listdir(self.input_dir):
            if filename.endswith(".pdf"):
                print("file name: " + filename)
                file_path = os.path.join(self.input_dir, filename)
                full_text = self.read_file(file_path)
                document = {
                    "text": full_text,
                    "metadata": {
                        "filename": filename,
                    }
                }
                documents.append(document)
                if len(documents) % 100 == 0:
                    print(f"{len(documents)} pdfs read from file system")

        return documents


def directory_exists(storage_directory: str):
    return os.path.exists(storage_directory)

def get_documents_from_directory(input_dir):
    custom_reader = CustomPDFReader(input_dir=input_dir)
    raw_documents = custom_reader.load_data()
    documents = []
    for i, doc in enumerate(raw_documents):
        doc_filename = doc["metadata"]["filename"]
        #documents.append(Document(text=doc["text"], metadata=doc["metadata"], doc_id=doc_filename, id_=generate_uuid5(doc_filename)))
        documents.append(Document(text=doc["text"], metadata=doc["metadata"], doc_id=doc_filename))
    return documents

def print_collection_details():
    if collection_exists():
        collection = weaviate_client.collections.get(collection_name)
        print(f"objects in collection: ",len(collection))
    else:
        print(f"collection does not exist")


def collection_exists():
    return weaviate_client.collections.exists(collection_name)

def connect_to_db():
    global weaviate_client
    if weaviate_client is None:
        # consider using parameter skip_init_checks to allow faster db connections
        weaviate_client = weaviate.connect_to_local(
            host="weaviate",
            port=8081,
            grpc_port=50051,
        )
    else:
        weaviate_client.connect()
    if weaviate_client.is_ready():
        print(f"databank connection established")
    else:
        print(f"databank connection could not be established")

def disconnect_from_db():
    if weaviate_client.is_ready():
        weaviate_client.close()
        print(f"databank connection terminated")
    else:
        print(f"no existing databank connection")

def get_weaviate_client():
    return weaviate_client