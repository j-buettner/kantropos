import http
import json
import traceback
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from src.chat import process_chat, reset_chat, initialize


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup event
    initialize()
    print("Application startup")
    yield
    # Shutdown event
    print("Application shutdown")

app = FastAPI(lifespan=lifespan)


@app.post("/chat", status_code=http.HTTPStatus.OK)
async def chat(request: Request, response: Response):
    try:
        body = await request.body()
        result = process_chat(body.decode())
        result_parsed = json.loads(result)
        return result_parsed
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json


@app.post("/chat/reset", status_code=http.HTTPStatus.NO_CONTENT)
def reset(response: Response):
    try:
        reset_chat()
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
