import http
import json
import os
import re
import traceback

from fastapi import FastAPI, Query, Response
from llama_index.core import StorageContext, VectorStoreIndex
from llama_index.core.node_parser import SentenceSplitter
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding
from util.database_util import (collection_exists, connect_db, create_client,
                                delete_collection_by_name, disconnect_db,
                                get_vector_store, print_collection_details)
from util.document_util import get_documents_from_directory
from util.markdown_util import create_markdown_files
from util.metadata_util import MetadataUpdater

app = FastAPI()


@app.post("/markdowns", status_code=http.HTTPStatus.CREATED)
async def create_markdown(
    response: Response,
    data_dir: str = Query(
        default=os.getenv("DATA_DIRECTORY", os.getenv("DEFAULT_DATA_DIRECTORY")),
        description="The directory containing the PDF files",
    ),
):
    print(f"Start creating markdowns for corpus: {data_dir}")
    try:
        create_markdown_files(data_dir)
        return {
            "message": f"Markdown files created successfully for corpus: {data_dir}"
        }
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error:": str(e), "traceback": error_trace})
        return error_json


@app.post("/embeddings", status_code=http.HTTPStatus.CREATED)
async def embed(
    response: Response,
    data_dir: str = Query(
        default=os.getenv("DATA_DIRECTORY", os.getenv("DEFAULT_DATA_DIRECTORY")),
        description="The directory containing the PDF files",
    ),
    ollama_base_url: str = Query(
        default=os.getenv("OLLAMA_BASE_URL", os.getenv("DEFAULT_OLLAMA_BASE_URL")),
        description="The url to connect to Ollama",
    ),
    embed_model_name: str = Query(
        default=os.getenv("EMBED_MODEL", os.getenv("DEFAULT_EMBED_MODEL")),
        description="The name of the embed model",
    ),
    chunk_size: int = Query(
        default=int(os.getenv("CHUNK_SIZE", 1024)),
        description="Length of the text segments into which the documents should be divided for embedding",
    ),
    chunk_overlap: int = Query(
        default=int(os.getenv("CHUNK_OVERLAP", os.getenv("DEFAULT_CHUNK_OVERLAP"))),
        description="Number of characters that should overlap between two adjacent chunks",
    ),
    embed_batch_size: int = Query(
        default=int(
            os.getenv("EMBED_BATCH_SIZE", os.getenv("DEFAULT_EMBED_BATCH_SIZE"))
        ),
        description="Number of chunks processed simultaneously when computing embeddings",
    ),
    fill_db_from_scratch: bool = Query(
        default=os.getenv("FILL_DB_FROM_SCRATCH", False),
        description="Removes the collection and embeds the files from scratch",
    ),
    update_metadata: bool = False,
):
    print(f"Start embedding corpus {data_dir} with embed model {embed_model_name}")
    try:
        collection_name_prefix = f"Collection_{os.path.basename(data_dir)}"

        if embed_model_name == "OpenAIEmbedding":
            embed_model = OpenAIEmbedding(embed_batch_size=embed_batch_size)
        else:
            embed_model = OllamaEmbedding(
                model_name=embed_model_name,
                base_url=ollama_base_url,
                embed_batch_size=embed_batch_size,
            )

        collection_name_postfix = re.sub(r"[/:]", "-", embed_model_name)
        collection_name = (
            f"{collection_name_prefix}_embedding_{collection_name_postfix}"
        )

        create_client()
        connect_db()
        vector_store = get_vector_store(collection_name)

        if collection_exists(collection_name) and fill_db_from_scratch:
            vector_store = delete_collection_by_name(collection_name)

        documents = get_documents_from_directory(data_dir)
        transformations = [
            SentenceSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        ]
        if not collection_exists(collection_name):
            print(f"creating collection: {collection_name}")
            storage_context = StorageContext.from_defaults(vector_store=vector_store)
            VectorStoreIndex.from_documents(
                documents,
                storage_context=storage_context,
                embed_model=embed_model,
                show_progress=True,
                transformations=transformations,
            )
            print(f"adding metadata")
            pdf_files = [
                os.path.splitext(document.get_doc_id())[0] for document in documents
            ]
            metadata_updater = MetadataUpdater(data_dir)
            metadata_updater.insert_metadata(pdf_files, update_metadata)
        else:
            print(f"updating collection: {collection_name}")
            index = VectorStoreIndex.from_vector_store(
                vector_store=vector_store, embed_model=embed_model
            )
            if update_metadata:
                print("updating metadata")
                metadata_updater = MetadataUpdater(data_dir)
                metadata_updater.connect_to_db()
                for doc in documents:
                    index.update_ref_doc(
                        doc, show_progress=True, transformations=transformations
                    )
                    metadata_updater.update_metadata_entry(
                        os.path.splitext(doc.get_doc_id())[0]
                    )
                    metadata_updater.commit_db_changes()
                metadata_updater.disconnect_from_db()
                print("finished updating metadata")
            else:
                for doc in documents:
                    index.update_ref_doc(
                        doc, show_progress=True, transformations=transformations
                    )
        print_collection_details(collection_name)
        disconnect_db()
        print(f"finished embedding")

        return {
            "message": f"Embedding successful for corpus {data_dir} with embedding {embed_model_name}"
        }
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error:": str(e), "traceback": error_trace})
        return error_json
