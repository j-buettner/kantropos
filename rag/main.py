import http
import json
import traceback

from fastapi import FastAPI, Request, Response

from src.chat import process_chat, initialize_vector_store_index

app = FastAPI()


@app.on_event("startup")
def startup_event():
    initialize_vector_store_index()


@app.post("/chat", status_code=http.HTTPStatus.OK)
async def chat(request: Request, response: Response):
    try:
        request_body = await request.json()
        result = process_chat(request_body)
        result_parsed = json.loads(result)
        return result_parsed
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json
