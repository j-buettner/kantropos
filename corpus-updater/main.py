import http
import importlib.util
import json
import re
import traceback

from config import SyncMode, embed_configs
from fastapi import FastAPI, Path, Query, Response
from llama_index.core import StorageContext, VectorStoreIndex
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding
from util.llama_index_util import CustomSentenceSplitter

if importlib.util.find_spec("llama_index.embeddings.huggingface") is not None:
    from llama_index.embeddings.huggingface import HuggingFaceEmbedding

    HAS_HUGGINGFACE_EMBEDDING = True
else:
    HAS_HUGGINGFACE_EMBEDDING = False
from util.database_util import (collection_exists, connect_db, create_client,
                                delete_collection_by_name, disconnect_db,
                                get_existing_doc_ids, get_vector_store,
                                print_collection_details)
from util.document_util import get_documents_from_directory
from util.markdown_util import create_markdown_files
from util.metadata_util import MetadataUpdater

app = FastAPI()


@app.post("/markdowns/{corpus}", status_code=http.HTTPStatus.CREATED)
async def create_markdown(
    response: Response,
    corpus: str = Path(
        ..., min_length=1, description="The corpus directory containing the PDF files"
    ),
):
    print(f"Start creating markdowns for corpus: {corpus}")
    try:
        create_markdown_files(corpus)
        return {"message": f"Markdown files created successfully for corpus: {corpus}"}
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error:": str(e), "traceback": error_trace})
        return error_json


@app.post("/embeddings/{corpus}", status_code=http.HTTPStatus.CREATED)
async def embed(
    response: Response,
    corpus: str = Path(
        default=...,
        min_length=1,
        description="The corpus directory containing the PDF files",
    ),
    base_url: str = Query(
        default=embed_configs.base_url, description="The url to connect to Ollama"
    ),
    model_name: str = Query(
        default=embed_configs.model_name, description="The name of the embed model"
    ),
    embed_batch_size: int = Query(
        default=embed_configs.embed_batch_size,
        description="Number of chunks processed simultaneously when computing embeddings",
    ),
    chunk_size: int = Query(
        default=embed_configs.chunk_size,
        description="Length of the text segments into which the documents should be divided for embedding",
    ),
    chunk_overlap: int = Query(
        default=embed_configs.chunk_overlap,
        description="Number of characters that should overlap between two adjacent chunks",
    ),
    embedding_revision_sha: str = Query(
        default=embed_configs.embedding_revision_sha,
        description="Embedding revision sha",
    ),
    torch_dtype: str = Query(
        default=embed_configs.torch_dtype,
        description="Embedding torch dtype",
    ),
    sync_mode: SyncMode = Query(
        default=embed_configs.sync_mode,
        description="Mode used to reconcile the corpus with existing stored data",
    ),
):
    print(f"Start embedding corpus {corpus} with embed model {model_name}")
    try:
        if model_name == "OpenAIEmbedding":
            embed_model = OpenAIEmbedding(embed_batch_size=embed_batch_size)
        elif model_name.startswith("jinaai/jina-embeddings"):
            if not HAS_HUGGINGFACE_EMBEDDING:
                raise ValueError(
                    f"llama-index-embeddings-huggingface is not installed. Choose a different embedding model instead "
                    f"of '{model_name}' or make sure that llama-index-embeddings-huggingface is installed.'"
                )
            model_kwargs = {}
            if embedding_revision_sha and embedding_revision_sha.strip():
                model_kwargs["revision"] = embedding_revision_sha.strip()
            if torch_dtype and torch_dtype.strip():
                model_kwargs["torch_dtype"] = torch_dtype.strip()
            embed_model = HuggingFaceEmbedding(
                model_name=model_name,
                trust_remote_code=True,
                embed_batch_size=embed_batch_size,
                model_kwargs=model_kwargs,
            )
        else:
            embed_model = OllamaEmbedding(
                model_name=model_name,
                base_url=base_url,
                embed_batch_size=embed_batch_size,
            )

        collection_name_prefix = f"Collection_{corpus}"
        collection_name_postfix = re.sub(r"[/:]", "-", model_name)
        collection_name = (
            f"{collection_name_prefix}_embedding_{collection_name_postfix}"
        )

        create_client()
        connect_db()
        vector_store = get_vector_store(collection_name)

        if sync_mode == SyncMode.REPLACE and collection_exists(collection_name):
            vector_store = delete_collection_by_name(collection_name)

        documents = get_documents_from_directory(corpus)
        transformations = [
            CustomSentenceSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        ]
        metadata_updater = MetadataUpdater(corpus)
        metadata_updater.connect_to_db()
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
            print(f"upserting metadata")
            pdf_keys = [document.id_ for document in documents]
            metadata_updater.insert_metadata(pdf_keys)
            print("finished creating")
        else:
            index = VectorStoreIndex.from_vector_store(
                vector_store=vector_store,
                embed_model=embed_model,
                show_progress=True,
                transformations=transformations,
            )
            if sync_mode == SyncMode.UPSERT:
                print(
                    f"upserting metadata and embeddings in collection: {collection_name}"
                )
                for doc in documents:
                    index.update_ref_doc(doc)
                    metadata_updater.update_metadata_entry(doc.id_)
                    metadata_updater.commit_db_changes()
                print("finished upserting")
            else:
                print(
                    f"upserting metadata and embeddings for new documents in collection: {collection_name}"
                )
                existing_doc_ids = get_existing_doc_ids(collection_name)
                new_documents = [
                    doc for doc in documents if doc.id_ not in existing_doc_ids
                ]
                for doc in new_documents:
                    index.insert(doc)
                    metadata_updater.update_metadata_entry(doc.id_)
                    metadata_updater.commit_db_changes()
                print(f"finished upserting new documents")
        metadata_updater.disconnect_from_db()
        print_collection_details(collection_name)
        disconnect_db()
        print(f"finished embedding")

        return {
            "message": f"Embedding successful for corpus {corpus} with embedding {model_name}"
        }
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json


@app.post("/metadata/{corpus}", status_code=http.HTTPStatus.CREATED)
async def update_metadata(
    response: Response,
    corpus: str = Path(
        ..., min_length=1, description="The corpus directory containing the PDF files"
    ),
):
    print(f"Start updating the metadata for corpus: {corpus}")
    try:
        metadata_updater = MetadataUpdater(corpus)
        metadata_updater.update_metadata()
        return {"message": f"Metadata updated successfully for corpus: {corpus}"}
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error:": str(e), "traceback": error_trace})
        return error_json
