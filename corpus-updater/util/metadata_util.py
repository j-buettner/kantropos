import os
from typing import Any, List, Optional, Tuple

import bibtexparser
import psycopg2


class MetadataUpdater:
    __corpus: str
    __metadata: dict | None
    __connection: Any
    __cursor: Any

    def __init__(self, corpus: str) -> None:
        self.__corpus = corpus
        metadata_filepath = os.path.join("corpora", corpus, "metadata.bib")

        print("DEBUG: metadata_filepath: " + metadata_filepath)

        if os.path.exists(metadata_filepath):
            self.__metadata = bibtexparser.parse_file(metadata_filepath).entries_dict
        else:
            self.__metadata = None
        print("DEBUG: PRINIT INIT METADATA")
        print(self.__metadata)

    def metadata_exists(self) -> bool:
        if not self.__metadata:
            print(f"No metadata to update: 'metadata.bib' not found.")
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

    @staticmethod
    def __remove_outer_braces(value: str) -> str:
        if value.startswith("{") and value.endswith("}"):
            value = value[1:-1].strip()
        return value

    def __extract_metadata(self, key: str) -> Tuple[str, str, int, List[str]] | None:
        print("DEBUG: EXTRACT METDATA INTERN")
        for entry_key, entry in self.__metadata.items():
            print("DEBUG: START METADATA EXTRACTING")
            print("DEBUG: enztry: " + str(entry))
            print("DEBUG: key: "  + str(key))
            if (
                "file" in entry
                and self.__remove_outer_braces(entry["file"]) == f"{key}:PDF" #TODO: remove one of the {}
            ):
                print("DEBUG: GET TITLE")
                title_field = entry.get("title", None)
                title = title_field.value if title_field else None
                if title:
                    title = title.replace("{", "").replace("}", "")
                paper_abstract_field = entry.get("abstract", None)
                paper_abstract = (
                    self.__remove_outer_braces(paper_abstract_field.value)
                    if paper_abstract_field
                    else None
                )
                print("DEBUG: GET YEAR")
                year_field = entry.get("year", None)
                publication_year = None
                if year_field:
                    try:
                        publication_year = (
                            int(self.__remove_outer_braces(year_field.value))
                            if year_field.value
                            else None
                        )
                    except ValueError:
                        publication_year = None
                print("DEBUG: GET AUTHORS")
                authors_field = entry.get("author", "")
                authors = []
                if authors_field:
                    print("DEBUG: HAS AUTHORS")
                    authors_str = self.__remove_outer_braces(authors_field.value)
                    authors = [
                        a.strip()
                        for a in authors_str.replace("\n", " ").split(" and ")
                        if a.strip()
                    ]
                return title, paper_abstract, publication_year, authors
            print("DEBUG: NOTHING TO RETURN AFTER EXTRACTING METADATA")
        return None

    def extract_title_author_year_from_metadata_for_given_pdf(self, pdf_file):
        print("DEBUG: PDF NAME" + pdf_file)
        print("DEBUG: PRINT METADATA IN EXTRACTOR")
        print(self.__metadata)
        full_metadata = self.__extract_metadata(pdf_file)
        print("DEBUG: FULL EXTRACTED METADATA:", full_metadata)
        title = full_metadata[0]
        year = full_metadata[2]
        authors = full_metadata[3]
        return title, year, authors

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
        if not self.metadata_exists():
            return
        self.connect_to_db()

        for key in keys:
            self.update_metadata_entry(key, update_existing_metadata)

        self.commit_db_changes()
        self.disconnect_from_db()

    def update_metadata(self):
        input_dir = os.path.join("corpora", self.__corpus)
        keys = [file for file in os.listdir(input_dir) if file.endswith(".pdf")]

        self.insert_metadata(keys, True)

        print(f"finished updating metadata")
