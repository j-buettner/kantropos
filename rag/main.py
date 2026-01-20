import http
import json
import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from util.chat_util import initialize_default_collection, parse_follow_up_questions, process_chat, generate_follow_up_questions
from util.corpora_util import CorpusService


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup event
    initialize_default_collection()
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
