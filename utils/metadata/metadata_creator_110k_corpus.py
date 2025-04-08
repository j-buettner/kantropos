# This is the python script used to create the flyway migration scripts for the metadata of the 110k corpus

import json

# Was provided by MPI
# Extracting the information depends on the format of the metadata provided!
input_file = "metadata.json"

# Output was split into several files, so that the flyway migration could execute the migration stepwise
# See README.md for naming conventions of the migration files
output_file1 = "V3__Insert_corpus110k_metadata_part1.sql"
output_file2 = "V3.1__Insert_corpus110k_metadata_part2.sql"
output_file3 = "V3.2__Insert_corpus110k_metadata_part3.sql"
output_file4 = "V3.3__Insert_corpus110k_metadata_part4.sql"
output_file5 = "V3.4__Insert_corpus110k_metadata_part5.sql"
output_file6 = "V3.5__Insert_corpus110k_metadata_part6.sql"
output_file7 = "V3.6__Insert_corpus110k_metadata_authors_part1.sql"
output_file8 = "V3.7__Insert_corpus110k_metadata_authors_part2.sql"
output_file9 = "V3.8__Insert_corpus110k_metadata_blacklisted.sql"

# The metadata_id was taken from database that is currently initially filled with metadata already (see api/src/main/resources/db/migration/V1__Base_version.sql)
# The last assigned id was 3522, and we increment the id by 1 for each entry
metadata_id = 3523

# Metadata that didn't cause any errors when using COPY for inserting multiple entries into the database
metadata_inserts = []
metadata_authors_inserts = []

# Metadata that caused errors when trying to use COPY for inserting entries into the database
# These metadata are added using less efficient INSERT statements instead
blacklist = ["W4392538811", "W2099036524", "W4288086160"]
blacklist_inserts = []
blacklist_author_inserts = []

# Extracting and transforming the data from the input file
with open(input_file, "r", encoding="utf-8") as f:
    metadata = json.load(f)

for key, value in metadata.items():
    title = value.get("title", None)
    paper_abstract = value.get("abstract", None)
    publication_year = value.get("publication_year", None)
    authors = value.get("authors", [])

    if key not in blacklist:
        # Clean up values and create COPY input line for the metadata entry
        # You might need to fix other things depending on the values provided
        if title is None:
            title = "\\N"
        else:
            title = title.replace(r"\.", r"\\.")
        if paper_abstract is None:
            paper_abstract = "\\N"
        else:
            paper_abstract = paper_abstract.replace(r"\.", r"\\.")
        if publication_year is None:
            publication_year = "\\N"

        values = f"{metadata_id}\t{key}\tcorpus_110k\t{publication_year}\t{title}\t{paper_abstract}"
        metadata_inserts.append(values)

        for order, author in enumerate(authors):
            metadata_authors_inserts.append(f"{metadata_id}\t{author}\t{order}")

        metadata_id += 1
    else:
        # Clean up values and create INSERT input line for metadata entry
        # You might need to fix other things depending on the values provided
        if title is not None:
            title = title.replace("'", "''")
            title = f"'{title}'"
        if paper_abstract is not None:
            paper_abstract = paper_abstract.replace("'", "''")
            paper_abstract = f"'{paper_abstract}'"

        values = f"        ('{key}', 'corpus_110k', {publication_year if publication_year is not None else 'NULL'}, {title if title is not None else 'NULL'}, {paper_abstract if paper_abstract is not None else 'NULL'})"
        blacklist_inserts.append(values)

        for order, author in enumerate(authors):
            blacklist_author_inserts.append(
                f"        ((SELECT im.id FROM inserted_metadata im WHERE im.key = '{key}'), '{author}', {order})"
            )

# Creating the flyway migration files
metadata_inserts_part1 = metadata_inserts[:20000]
metadata_inserts_part2 = metadata_inserts[20000:40000]
metadata_inserts_part3 = metadata_inserts[40000:60000]
metadata_inserts_part4 = metadata_inserts[60000:80000]
metadata_inserts_part5 = metadata_inserts[80000:100000]
metadata_inserts_part6 = metadata_inserts[100000:]

halfway = len(metadata_authors_inserts) // 2
metadata_authors_inserts_part1 = metadata_authors_inserts[:halfway]
metadata_authors_inserts_part2 = metadata_authors_inserts[halfway:]

with open(output_file1, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part1) + "\n\\.\n")

with open(output_file2, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part2) + "\n\\.\n")

with open(output_file3, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part3) + "\n\\.\n")

with open(output_file4, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part4) + "\n\\.\n")

with open(output_file5, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part5) + "\n\\.\n")

with open(output_file6, "w") as f:
    f.write(
        "COPY public.metadata (id, key, corpus, publication_year, title, paper_abstract) FROM stdin;\n"
    )
    f.write("\n".join(metadata_inserts_part6) + "\n\\.\n")

with open(output_file7, "w") as f:
    f.write(
        "COPY public.metadata_authors (metadata_id, author, author_order) FROM stdin;\n"
    )
    f.write("\n".join(metadata_authors_inserts_part1) + "\n\\.\n")

with open(output_file8, "w") as f:
    f.write(
        "COPY public.metadata_authors (metadata_id, author, author_order) FROM stdin;\n"
    )
    f.write("\n".join(metadata_authors_inserts_part2) + "\n\\.\n")
    f.write(
        f"\nSELECT pg_catalog.setval('public.metadata_id_seq', {metadata_id-1}, true);\n"
    )

with open(output_file9, "w") as f:
    f.write("WITH inserted_metadata AS (\n")
    f.write(
        "    INSERT INTO public.metadata (key, corpus, publication_year, title, paper_abstract)\n"
    )
    f.write("    VALUES\n")
    f.write(",\n".join(blacklist_inserts) + "\n    RETURNING id, key\n)\n")

    if blacklist_author_inserts:
        f.write(
            "\nINSERT INTO public.metadata_authors (metadata_id, author, author_order)\n"
        )
        f.write("VALUES\n")
        f.write(",\n".join(blacklist_author_inserts) + ";\n")
