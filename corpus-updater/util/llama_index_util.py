from typing import List

from llama_index.core.node_parser import SentenceSplitter


class CustomSentenceSplitter(SentenceSplitter):

    def split_text_metadata_aware(self, text: str, metadata_str: str) -> List[str]:
        # metadata_len = len(self._tokenizer(metadata_str))
        # effective_chunk_size = self.chunk_size - metadata_len
        # if effective_chunk_size <= 0:
        #     raise ValueError(
        #         f"Metadata length ({metadata_len}) is longer than chunk size "
        #         f"({self.chunk_size}). Consider increasing the chunk size or "
        #         "decreasing the size of your metadata to avoid this."
        #     )
        # elif effective_chunk_size < 50:
        #     print(
        #         f"Metadata length ({metadata_len}) is close to chunk size "
        #         f"({self.chunk_size}). Resulting chunks are less than 50 tokens. "
        #         "Consider increasing the chunk size or decreasing the size of "
        #         "your metadata to avoid this.",
        #         flush=True,
        #     )
        #
        # return self._split_text(text, chunk_size=effective_chunk_size)
        return self._split_text(text, chunk_size=self.chunk_size)
