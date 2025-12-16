import http
import json
import traceback
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from util.chat_util import initialize_vector_store_index, process_chat


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup event
    initialize_vector_store_index()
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
        print("DEBUG: result_parsed: ", result_parsed)
        return result_parsed
    except Exception as e:
        response.status_code = http.HTTPStatus.INTERNAL_SERVER_ERROR
        error_trace = traceback.format_exc()
        print(error_trace)
        error_json = json.dumps({"error": str(e), "traceback": error_trace})
        return error_json
