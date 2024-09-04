import os

import pymupdf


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
