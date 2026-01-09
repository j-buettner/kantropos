import math
import os
import shutil
import traceback
from multiprocessing import Pool

import pymupdf4llm


def create_markdown_directory(input_dir: str) -> str:
    markdown_dir = os.path.join(input_dir, "markdown")
    if not os.path.exists(markdown_dir):
        os.makedirs(markdown_dir)
        print(f"Created markdown directory: {markdown_dir}")
    return markdown_dir


def copy_txt_files_to_markdown_directory(input_dir: str, markdown_dir: str) -> None:
    txt_files = [file for file in os.listdir(input_dir) if file.endswith(".txt")]
    if txt_files:
        print(f"Found {len(txt_files)} .txt file(s). Copying to markdown directory ...")
        for file in txt_files:
            src_path = os.path.join(input_dir, file)
            dst_path = os.path.join(markdown_dir, file)
            shutil.copy(src_path, dst_path)
        print(f"Successfully copied .txt file(s) to markdown directory")


def create_markdown_file(file_info):
    input_dir, markdown_dir, file = file_info
    markdown_filename = os.path.splitext(file)[0] + ".txt"
    markdown_path = os.path.join(markdown_dir, markdown_filename)

    if not os.path.exists(markdown_path):
        pdf_path = os.path.join(input_dir, file)
        try:
            markdown_content = pymupdf4llm.to_markdown(pdf_path)
            with open(markdown_path, "w") as markdown_file:
                markdown_file.write(markdown_content)
            print(f"Created markdown file: {markdown_path}")
        except Exception as e:
            print(f"Error processing {pdf_path}: {e}")
            print(traceback.format_exc())
    else:
        print(f"Markdown file already exists: {markdown_path}")


def create_markdown_files(corpus: str) -> None:
    input_dir = os.path.join("corpora", corpus)
    markdown_dir = create_markdown_directory(input_dir)

    copy_txt_files_to_markdown_directory(input_dir, markdown_dir)

    pdf_files = [file for file in os.listdir(input_dir) if file.endswith(".pdf")]

    file_info_list = [(input_dir, markdown_dir, file) for file in pdf_files]

    total_cpus = os.cpu_count()
    markdown_cpus = max(1, math.floor(total_cpus * 0.8))
    with Pool(processes=markdown_cpus) as pool:
        pool.map(create_markdown_file, file_info_list)

    print(f"Finished creating markdowns for {len(pdf_files)} pdf files")
