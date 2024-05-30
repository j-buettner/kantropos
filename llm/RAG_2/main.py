from fastapi import FastAPI
from pydantic import BaseModel
from postprocessor import process_query


class QueryRequest(BaseModel):
    query: str


app = FastAPI()


@app.get("/query/{content}")
def read_name(content: str):
    # return {"message": f"Hello {name}!"}
    response = process_query(content)
    return response
