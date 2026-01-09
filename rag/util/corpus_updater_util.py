import os
from typing import Any

import requests


class CorpusUpdaterRedirector:

    def __init__(self) -> None:
        self.__corpus_updater_url = "http://corpus-updater:8001"

    def __redirect_to_corpus_updater(self, endpoint: str, params: dict = None) -> Any:
        response = None
        try:
            url = os.path.join(self.__corpus_updater_url, endpoint)
            response = requests.post(url, params=params)
            response.raise_for_status()
            if response.status_code != 201:
                raise Exception(
                    f"Unexpected status code: {response.status_code}. Details: {response.text}"
                )
            return response.json()
        except requests.exceptions.RequestException as e:
            if not response is None:
                print(response.text)

    def create_markdown(self, corpus: str) -> dict:
        return self.__redirect_to_corpus_updater(f"markdowns/{corpus}")

    def embed(self, corpus: str, model_name: str) -> dict:
        params = {"model_name": model_name}
        return self.__redirect_to_corpus_updater(f"embeddings/{corpus}", params=params)


def create_collection(corpus: str, model_name: str) -> None:
    corpus_updater_redirector = CorpusUpdaterRedirector()

    markdown_response = corpus_updater_redirector.create_markdown(corpus)
    print(markdown_response.get("message"))

    embed_response = corpus_updater_redirector.embed(corpus, model_name)
    print(embed_response.get("message"))
