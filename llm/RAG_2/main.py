from fastapi import FastAPI
from pydantic import BaseModel
from postprocessor import process_query


class QueryRequest(BaseModel):
    query: str


app = FastAPI()


@app.get("/hello/{name}")
def read_name(name: str):
    # return {"message": f"Hello {name}!"}
    response = process_query(name)
    return response


@app.post("/test/")
def test(query_data: QueryRequest):
    # return query_data
    response = process_query(query_data.query)
    return response
