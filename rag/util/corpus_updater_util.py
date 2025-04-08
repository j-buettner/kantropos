import os

import requests


class CorpusUpdaterRedirector:

    def __init__(self):
        self.corpus_updater_url = "http://corpus-updater:8001"

    def redirect_to_corpus_updater(self, endpoint):
        try:
            url = os.path.join(self.corpus_updater_url, endpoint)
            response = requests.post(url)
            response.raise_for_status()
            if response.status_code != 201:
                raise Exception(
                    f"Unexpected status code: {response.status_code}. Details: {response.text}"
                )
            return response.json()
        except requests.exceptions.RequestException as e:
            raise Exception(f"Request failed: {str(e)}")

    def create_markdown(self):
        return self.redirect_to_corpus_updater("markdowns")

    def embed(self):
        return self.redirect_to_corpus_updater("embeddings")


def create_collection(data_dir):
    corpus_updater_redirector = CorpusUpdaterRedirector()

    markdown_dir = os.path.join("corpora", data_dir, "markdown")
    if not os.path.exists(markdown_dir):
        markdown_response = corpus_updater_redirector.create_markdown()
        print(markdown_response.get("message"))

    embed_response = corpus_updater_redirector.embed()
    print(embed_response.get("message"))
