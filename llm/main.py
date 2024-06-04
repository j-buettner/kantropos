from fastapi import FastAPI
from pydantic import BaseModel
from src.postprocessor import process_query
from src.chat import process_chat, reset_chat

class QueryRequest(BaseModel):
    query: str


app = FastAPI()


@app.get("/query/{content}")
def query(content: str):
    # process dialog with chat history
    response =process_chat(content)

    return response

@app.post("/reset")
def reset_chat():
    reset_chat()
    # TODO: return proper response
    return {"status": "ok"}