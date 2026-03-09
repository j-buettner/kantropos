import importlib.util
import os
import re
from typing import Literal

import yaml
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.llms.openai_like import OpenAILike

if importlib.util.find_spec("llama_index.embeddings.huggingface") is not None:
    from llama_index.embeddings.huggingface import HuggingFaceEmbedding

    HAS_HUGGINGFACE_EMBEDDING = True
else:
    HAS_HUGGINGFACE_EMBEDDING = False
from llama_index.llms.ollama import Ollama
from llama_index.llms.openai import OpenAI


class RetrievalConfig:
    Postprocessor = Literal["similarity", "reranker"]
    model_name: str
    embed_model: OpenAIEmbedding | OllamaEmbedding
    if HAS_HUGGINGFACE_EMBEDDING:
        embed_model: OpenAIEmbedding | OllamaEmbedding | HuggingFaceEmbedding
    default_corpus: str
    allowed_corpora: list[str]
    collection_name: str
    similarity_cutoff: float | None
    similarity_top_k: int | None
    postprocessor: Postprocessor | None

    def __init__(
        self,
        model_name: str,
        base_url: str,
        default_corpus: str,
        allowed_corpora: list[str],
        similarity_cutoff: float,
        similarity_top_k: int,
        postprocessor: Postprocessor,
        embedding_revision_sha: str = None,
        torch_dtype: str = None,
    ):
        self.model_name = model_name
        if model_name == "OpenAIEmbedding":
            self.embed_model = OpenAIEmbedding()
        elif model_name.startswith("jinaai/jina-embeddings"):
            if not HAS_HUGGINGFACE_EMBEDDING:
                raise ValueError(
                    f"llama-index-embeddings-huggingface is not installed. Choose a different embedding model instead "
                    f"of '{model_name}' or make sure that llama-index-embeddings-huggingface is installed.'"
                )
            model_kwargs = {}
            if embedding_revision_sha and embedding_revision_sha.strip():
                model_kwargs["revision"] = embedding_revision_sha.strip()
            if torch_dtype and torch_dtype.strip():
                model_kwargs["torch_dtype"] = torch_dtype.strip()
            self.embed_model = HuggingFaceEmbedding(
                model_name=model_name,
                trust_remote_code=True,
                model_kwargs=model_kwargs,
            )
        else:
            self.embed_model = OllamaEmbedding(model_name=model_name, base_url=base_url)

        self.default_corpus = default_corpus
        self.collection_name = (
            f"Collection_{default_corpus}_embedding_{re.sub(r'[/:]', '-', model_name)}"
        )
        if not allowed_corpora:
            self.allowed_corpora = [default_corpus]
        else:
            self.allowed_corpora = allowed_corpora
        self.similarity_cutoff = similarity_cutoff
        self.similarity_top_k = similarity_top_k
        if postprocessor and postprocessor == "reranker":
            self.postprocessor = postprocessor
        else:
            self.postprocessor = "similarity"

        print(
            {
                "model_name": model_name,
                "base_url": base_url,
                "embedding_revision_sha": embedding_revision_sha,
                "torch_dtype": torch_dtype,
                "embed_model.config": self.embed_model.model_config,
                "default_corpus": self.default_corpus,
                "allowed_corpora": self.allowed_corpora,
                "collection_name": self.collection_name,
                "similarity_cutoff": self.similarity_cutoff,
                "similarity_top_k": self.similarity_top_k,
                "postprocessor": self.postprocessor,
            }
        )


class LlmConfig:
    model: str
    temperature: float
    llm: OpenAI | Ollama
    context_template: str | None
    token_limit: int | None

    def __init__(
        self,
        model: str,
        base_url: str = None,
        temperature: float = None,
        context_window: int = None,
        request_timeout: float = None,
        context_template: str = None,
    ):
        self.model = model
        self.temperature = temperature

        if base_url == "https://chat-ai.academiccloud.de/v1":
            self.llm = OpenAILike(
                model=model,
                api_base=base_url,
                api_key=os.getenv("ACADEMIC_CLOUD_API_KEY"),
                temperature=temperature,
                is_chat_model=True,
                max_tokens=8000,
                context_window=context_window,
                timeout=request_timeout,
            )
        elif model == "gpt-3.5-turbo":
            self.llm = OpenAI(model=model, temperature=temperature, timeout=request_timeout)
        else:
            self.llm = Ollama(
                model=model,
                base_url=base_url,
                temperature=temperature,
                context_window=context_window,
                request_timeout=request_timeout,
            )

        if context_window is not None:
            self.token_limit = int(context_window * 0.75)

        self.context_template = context_template

        print(
            {
                "model": model,
                "base_url": base_url,
                "temperature": temperature,
                "context_window": context_window,
                "request_timeout": request_timeout,
                "llm.config": self.llm.model_config,
                "token_limit": self.token_limit,
                "context_template": self.context_template,
            }
        )

class DeepSearchConfig:
    max_questions: int
    model: str
    base_url: str
    temperature: float
    max_tokens: int
    request_timeout: float
    generate_questions_prompt: str
    synthesis_prompt: str
    llm: OpenAILike | OpenAI | Ollama
    def __init__(
            self,
            max_questions: int,
            model: str,
            base_url: str,
            temperature: float,
            max_tokens: int,
            request_timeout: float,
            generate_questions_prompt: str,
            synthesis_prompt: str
    ):
        self.max_questions = max_questions
        self.model = model
        self.base_url = base_url
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.request_timeout = request_timeout
        self.generate_questions_prompt = generate_questions_prompt
        self.synthesis_prompt = synthesis_prompt
        if base_url == "https://chat-ai.academiccloud.de/v1":
            self.llm = OpenAILike(
                model=model,
                api_base=base_url,
                api_key=os.getenv("ACADEMIC_CLOUD_API_KEY"),
                temperature=temperature,
                is_chat_model=True,
                max_tokens=max_tokens,
                timeout=request_timeout
            )
        elif model == "gpt-3.5-turbo":
            self.llm = OpenAI(model=model, temperature=temperature, max_tokens=max_tokens, timeout=request_timeout)
        else:
            self.llm = Ollama(
                model=model,
                base_url=base_url,
                temperature=temperature,
                max_tokens=max_tokens,
                request_timeout=request_timeout
            )


def load_retrieval_configs(retrieval_configurations: dict) -> RetrievalConfig:
    model_name_key = "model_name"
    base_url_key = "base_url"
    default_corpus_key = "default_corpus"
    model_name_value = retrieval_configurations.get(model_name_key)
    base_url_value = retrieval_configurations.get(base_url_key)
    default_corpus_value = retrieval_configurations.get(default_corpus_key)
    if model_name_value is None or default_corpus_value is None:
        print(
            f"debug: {model_name_key}: {model_name_value}, {default_corpus_key}: {default_corpus_value}"
        )
        raise ValueError(
            f"The retrieval configurations '{default_corpus_key}' and '{model_name_key}' are mandatory"
        )
    if not model_name_value == "OpenAIEmbedding" and base_url_value is None:
        raise ValueError(
            f"Missing mandatory retrieval configuration value: '{base_url_key}' is required when using Ollama embeddings."
        )

    return RetrievalConfig(
        model_name_value,
        base_url_value,
        default_corpus_value,
        retrieval_configurations.get("allowed_corpora", []),
        retrieval_configurations.get("similarity_cutoff"),
        retrieval_configurations.get("similarity_top_k"),
        retrieval_configurations.get("postprocessor"),
        retrieval_configurations.get("embedding_revision_sha"),
        retrieval_configurations.get("torch_dtype"),
    )


def load_llm_configs(llm_configurations: dict) -> LlmConfig:
    model_key = "model"
    base_url_key = "base_url"
    model_value = llm_configurations.get(model_key)
    base_url_value = llm_configurations.get(base_url_key)

    if model_value is None:
        raise ValueError(
            f"Missing mandatory llm configuration value: '{model_key}' is required."
        )
    if not model_value == "gpt-3.5-turbo" and base_url_value is None:
        raise ValueError(
            f"Missing mandatory llm configuration value: '{base_url_key}' is required when using Ollama as llm."
        )

    return LlmConfig(
        model_value,
        base_url_value,
        llm_configurations.get("temperature"),
        llm_configurations.get("context_window"),
        llm_configurations.get("request_timeout"),
        llm_configurations.get("context_template"),
    )

def load_deep_search_configs(deep_search_configurations: dict) -> DeepSearchConfig:
    max_questions_key = "max_questions"
    model_key = "model"
    base_url_key = "base_url"
    max_questions_value = deep_search_configurations.get(max_questions_key)
    model_value = deep_search_configurations.get(model_key)
    base_url_value = deep_search_configurations.get(base_url_key)

    if model_value is None:
        raise ValueError(
            f"Missing mandatory deep search configuration value: '{max_questions_key}' and '{model_key}' are required."
        )
    if not model_value == "gpt-3.5-turbo" and base_url_value is None:
        raise ValueError(
            f"Missing mandatory deep search configuration value: '{base_url_key}' is required when using {model_value} as llm."
        )

    return DeepSearchConfig(
        max_questions_value,
        model_value,
        base_url_value,
        deep_search_configurations.get("temperature"),
        deep_search_configurations.get("max_tokens"),
        deep_search_configurations.get("request_timeout"),
        deep_search_configurations.get("generate_questions_prompt"),
        deep_search_configurations.get("synthesis_prompt")
    )


with open("config.yml", "r") as file:
    configs = yaml.safe_load(file)
retrieval_configs = load_retrieval_configs(configs.get("retrieval", {}))
llm_configs = load_llm_configs(configs.get("llm", {}))
deep_search_configs = load_deep_search_configs(configs.get("deep_search", {}))
with open("corpora.yml", "r", encoding="utf-8") as file:
    corpora_data = yaml.safe_load(file)
