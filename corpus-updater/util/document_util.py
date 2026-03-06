import os
from typing import List

from llama_index.core import Document
from util.metadata_util import MetadataUpdater


class CustomPDFReader:

    def __init__(self, corpus: str) -> None:
        self.input_dir = os.path.join("corpora", corpus)
        self.metadata_updater = MetadataUpdater(corpus)

    def load_markdown_data(self) -> List[dict]:
        documents = []
        missing_markdown_files = []
        pdf_files = [
            file for file in os.listdir(self.input_dir) if file.endswith(".pdf")
        ]
        for pdf_file in pdf_files:
            print(f"processing file: {pdf_file}")
            markdown_file = f"{os.path.splitext(pdf_file)[0]}.txt"
            markdown_path = os.path.join(self.input_dir, "markdown", markdown_file)
            title, year, author = (
                self.metadata_updater.extract_title_author_year_from_metadata_for_given_pdf(
                    pdf_file
                )
            )
            author = "; ".join(str(a) for a in author)
            if os.path.exists(markdown_path):
                with open(markdown_path, "r", encoding="utf-8") as file:
                    document = {
                        "text": file.read(),
                        "metadata": {
                            "filename": pdf_file,
                            "title": title,
                            "year": year,
                            "author": author,
                        },
                    }
                    documents.append(document)
            else:
                missing_markdown_files.append(markdown_file)
            if len(documents) % 100 == 0:
                print(f"{len(documents)} pdfs processed from file system")
        print(
            f"{len(missing_markdown_files)} markdown files are missing: {missing_markdown_files}"
        )
        return documents


def get_documents_from_directory(corpus: str) -> List[Document]:
    custom_reader = CustomPDFReader(corpus=corpus)
    raw_documents = custom_reader.load_markdown_data()
    documents = []
    for i, doc in enumerate(raw_documents):
        doc_filename = doc["metadata"]["filename"]
        documents.append(
            Document(
                text=doc["text"],
                metadata=doc["metadata"],
                doc_id=doc_filename,
                excluded_embed_metadata_keys=list(doc["metadata"].keys()),
                excluded_llm_metadata_keys=["filename"],
                text_template="<metadata>\n{metadata_str}\n<content>\n{content}",
            )
        )
    return documents
