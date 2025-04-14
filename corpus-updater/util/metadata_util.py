import json
import os
from typing import Any, List, Optional, Tuple

import psycopg2


class MetadataUpdater:
    __corpus: str
    __metadata: dict | None
    __connection: Any
    __cursor: Any

    def __init__(self, corpus: str) -> None:
        self.__corpus = corpus
        metadata_filepath = os.path.join("corpora", corpus, "metadata", "metadata.json")

        if os.path.exists(metadata_filepath):
            with open(metadata_filepath, "r", encoding="utf-8") as f:
                self.__metadata = json.load(f)
        else:
            self.__metadata = None

    def metadata_json_exists(self) -> bool:
        if not self.__metadata:
            print(f"No metadata to update: 'metadata.json' not found.")
            return False
        return True

    def connect_to_db(self) -> None:
        db_params = {
            "dbname": "kantropos",
            "user": "kantropos-user",
            "password": os.getenv("POSTGRES_PASSWORD"),
            "host": "db",
            "port": "5432",
        }
        self.__connection = psycopg2.connect(**db_params)
        self.__cursor = self.__connection.cursor()

    def commit_db_changes(self) -> None:
        self.__connection.commit()

    def disconnect_from_db(self) -> None:
        self.__cursor.close()
        self.__connection.close()

    def __extract_metadata(self, key: str) -> Tuple[str, str, int, List[str]] | None:
        if key in self.__metadata:
            entry = self.__metadata[key]
            title = entry.get("title", None)
            paper_abstract = entry.get("abstract", None)
            publication_year = entry.get("publication_year", None)
            authors = entry.get("authors", [])
            return title, paper_abstract, publication_year, authors
        return None

    def __update_metadata(
        self,
        key: str,
        title: str,
        paper_abstract: str,
        publication_year: int,
        update: bool,
    ) -> int | None:
        if update:
            on_conflict_query = """DO UPDATE
                SET
                    publication_year = EXCLUDED.publication_year,
                    title = EXCLUDED.title,
                    paper_abstract = EXCLUDED.paper_abstract
            """
        else:
            on_conflict_query = "DO NOTHING"
        metadata_query = f"""
            INSERT INTO metadata (key, corpus, publication_year, title, paper_abstract)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (key, corpus) {on_conflict_query}
            RETURNING id
        """
        self.__cursor.execute(
            metadata_query,
            (key, self.__corpus, publication_year, title, paper_abstract),
        )
        metadata = self.__cursor.fetchone()
        if metadata:
            return metadata[0]
        return None

    def __insert_authors(self, metadata_id: int, authors: List[str]) -> None:
        self.__cursor.execute(
            "DELETE FROM metadata_authors WHERE metadata_id = %s;", (metadata_id,)
        )

        insert_author_query = """
            INSERT INTO metadata_authors (metadata_id, author, author_order)
            VALUES (%s, %s, %s)
        """
        for order, author in enumerate(authors):
            self.__cursor.execute(insert_author_query, (metadata_id, author, order))

    def update_metadata_entry(
        self, key: str, update_existing_metadata: Optional[bool] = True
    ) -> None:
        metadata = self.__extract_metadata(key)
        if metadata:
            metadata_id = self.__update_metadata(
                key, metadata[0], metadata[1], metadata[2], update_existing_metadata
            )
            if metadata_id:
                self.__insert_authors(metadata_id, metadata[3])

    def insert_metadata(self, keys: List[str], update_existing_metadata: bool) -> None:
        if not self.metadata_json_exists():
            return
        self.connect_to_db()

        for key in keys:
            self.update_metadata_entry(key, update_existing_metadata)

        self.commit_db_changes()
        self.disconnect_from_db()

    def update_metadata(self):
        input_dir = os.path.join("corpora", self.__corpus)
        keys = [
            os.path.splitext(file)[0]
            for file in os.listdir(input_dir)
            if file.endswith(".pdf")
        ]

        self.insert_metadata(keys, True)

        print(f"finished updating metadata")
