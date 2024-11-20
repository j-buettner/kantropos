import os
import pymupdf
import pymupdf4llm
from llama_index.core import Document


class CustomPDFReader:

    def __init__(self, input_dir):
        self.input_dir = input_dir

    def read_file(self, file_path):
        # Custom method to read a single PDF as one document
        if os.getenv("PDF_READER") == "pymupdf4llm":
            md_text = pymupdf4llm.to_markdown(file_path)
            return md_text
        else:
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
        documents.append(Document(text=doc["text"], metadata=doc["metadata"], doc_id=doc_filename))
    return documents
