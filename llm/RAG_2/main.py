from typing import Union
from fastapi import FastAPI
from postprocessor import process_query

app = FastAPI()


@app.get("/hello/{name}")
def read_name(name: str):
    #return {"message": f"Hello {name}!"}
    response = process_query(name)
    return response
