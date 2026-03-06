import re

from config import corpora_data, retrieval_configs
from util.database_util import get_collections


class CorpusService:
    COLLECTION_NAME_PREFIX = "Collection_"
    COLLECTION_NAME_SUFFIX = (
        f"_embedding_{re.sub(r'[/:]', '-', retrieval_configs.model_name)}"
    )

    async def get_available_corpora(self):
        existing_corpora = await self.get_corpora_for_embed_model()
        available_corpora = [
            corpus
            for corpus in existing_corpora
            if corpus in retrieval_configs.allowed_corpora
        ]
        return {
            "availableCorpora": self._get_data_for_available_corpora(available_corpora),
            "defaultCorpus": self._get_corpus_data(retrieval_configs.default_corpus),
        }

    async def get_corpora_for_embed_model(self) -> list[str]:
        collections = await get_collections()
        existing_corpora = []
        for collection in collections.collections:
            collection_name = collection.name
            if collection_name.endswith(self.COLLECTION_NAME_SUFFIX):
                if not collection_name.startswith(self.COLLECTION_NAME_PREFIX):
                    raise ValueError(
                        f"Unexpected collection name. Collection '{collection_name}' should start with '{self.COLLECTION_NAME_PREFIX}'."
                    )
                corpus = collection_name[
                    len(self.COLLECTION_NAME_PREFIX) : -len(self.COLLECTION_NAME_SUFFIX)
                ]
                existing_corpora.append(corpus)
        return existing_corpora

    def _get_data_for_available_corpora(
        self, available_corpora: list[str]
    ) -> list[dict[str, str]]:
        available_corpora_data = []
        for corpus_name in available_corpora:
            available_corpora_data.append(self._get_corpus_data(corpus_name))
        return available_corpora_data

    @staticmethod
    def _get_corpus_data(corpus_name: str) -> dict[str, str]:
        corpus_data = corpora_data.get(corpus_name, {})
        return {
            "corpus": corpus_name,
            "displayName": corpus_data.get("displayName", corpus_name),
            "description": corpus_data.get("description", ""),
        }
