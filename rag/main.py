import http
import json
import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response

from config import retrieval_configs
from util.chat_util import (
    generate_follow_up_questions,
    initialize_default_collection,
    parse_follow_up_questions,
    process_chat,
    remove_think_block,
    synthesize_final_answer,
)
from util.corpora_util import CorpusService


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup event
    initialize_default_collection()

    corpus_service = CorpusService()
    existing_corpora = await corpus_service.get_corpora_for_embed_model()
    print(
        f"For embed model '{retrieval_configs.model_name}' the following corpora exist: {existing_corpora}"
    )

    print("Application startup")
    yield
    # Shutdown event
    print("Application shutdown")


app = FastAPI(lifespan=lifespan)


@app.post("/chat", status_code=http.HTTPStatus.OK)
async def chat(request: Request, response: Response):
    try:
        request_body = await request.json()
        result = await process_chat(request_body)
        result_parsed = json.loads(result)
        return result_parsed
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json


@app.get("/corpora", status_code=http.HTTPStatus.OK)
async def get_corpora(response: Response):
    try:
        corpus_service = CorpusService()
        result = await corpus_service.get_available_corpora()
        return result
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json


@app.post("/follow-up", status_code=http.HTTPStatus.OK)
async def get_follow_up_questions(request: Request, response: Response):
    try:
        request_body = await request.json()
        result = await generate_follow_up_questions(request_body)
        return parse_follow_up_questions(result.text)
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json


@app.post("/synthesize-final-answer", status_code=http.HTTPStatus.OK)
async def get_synthesized_final_answer(request: Request, response: Response):
    try:
        request_body = await request.json()
        result = await synthesize_final_answer(request_body)
        answer, thinking = remove_think_block(result.text)
        return {"answer": answer, "thinking": thinking}
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json
