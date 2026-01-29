import yaml


class EmbedConfig:
    model_name: str
    base_url: str | None
    embed_batch_size: int | None
    chunk_size: int | None
    chunk_overlap: int | None
    fill_db_from_scratch: bool | None
    update_existing_metadata: bool | None
    embedding_revision_sha: str | None
    torch_dtype: str | None

    def __init__(
        self,
        model_name: str,
        base_url: str,
        embed_batch_size: int = None,
        chunk_size: int = None,
        chunk_overlap: int = None,
        fill_db_from_scratch: bool = None,
        update_existing_metadata: bool = None,
        embedding_revision_sha: str = None,
        torch_dtype: str = None,
    ) -> None:
        self.model_name = model_name
        self.base_url = base_url
        self.embed_batch_size = embed_batch_size
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.fill_db_from_scratch = fill_db_from_scratch
        self.update_existing_metadata = update_existing_metadata
        self.embedding_revision_sha = embedding_revision_sha
        self.torch_dtype = torch_dtype
        print(
            {
                "model_name": {model_name},
                "base_url": {base_url},
                "embed_batch_size": embed_batch_size,
                "chunk_size": chunk_size,
                "chunk_overlap": chunk_overlap,
                "fill_db_from_scratch": fill_db_from_scratch,
                "update_existing_metadata": update_existing_metadata,
                "embedding_revision_sha": embedding_revision_sha,
                "torch_dtype": torch_dtype,
            }
        )


def load_embed_configs(embed_configurations: dict) -> EmbedConfig:
    model_name_key = "model_name"
    base_url_key = "base_url"
    model_name_value = embed_configurations.get(model_name_key)
    base_url_value = embed_configurations.get(base_url_key)
    if model_name_value is None:
        raise ValueError(
            f"Missing mandatory embed configuration value: '{model_name_key}' is required."
        )
    if not model_name_value == "OpenAIEmbedding" and base_url_value is None:
        raise ValueError(
            f"Missing mandatory embed configuration value: '{base_url_key}' is required when using Ollama embeddings."
        )

    return EmbedConfig(
        model_name_value,
        base_url_value,
        embed_configurations.get("embed_batch_size"),
        embed_configurations.get("chunk_size"),
        embed_configurations.get("chunk_overlap"),
        embed_configurations.get("fill_db_from_scratch"),
        embed_configurations.get("update_existing_metadata"),
        embed_configurations.get("embedding_revision_sha"),
        embed_configurations.get("torch_dtype"),
    )


with open("config.yml", "r") as file:
    configs = yaml.safe_load(file)
embed_configs = load_embed_configs(configs.get("embedding", {}))
