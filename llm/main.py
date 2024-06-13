import http
import json

from fastapi import FastAPI, Request, Response

from src.chat import process_chat, reset_chat, initialize

app = FastAPI()


@app.on_event("startup")
def startup_event():
    initialize()


@app.post("/chat", status_code=http.HTTPStatus.OK)
async def query(request: Request, response: Response):
    try:
        body = await request.body()
        result = process_chat(body.decode())
        result_parsed = json.loads(result)
        return result_parsed
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_json = json.dumps({"error": str(e)})
        return error_json


@app.post("/chat/reset", status_code=http.HTTPStatus.NO_CONTENT)
def reset(response: Response):
    try:
        reset_chat()
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
