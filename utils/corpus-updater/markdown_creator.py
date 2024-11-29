import os
import pymupdf4llm

def create_markdown_directory(input_dir):
    markdown_dir = os.path.join(input_dir, 'markdown')
    if not os.path.exists(markdown_dir):
        os.makedirs(markdown_dir, exist_ok=True)
        print(f"Created markdown directory: {markdown_dir}")
    return markdown_dir

def create_markdown_files(input_dir):
    markdown_dir = create_markdown_directory(input_dir)

    pdf_files = [file for file in os.listdir(input_dir) if file.endswith(".pdf")]
    total_count = len(pdf_files)
    processed_count = 0

    for file in pdf_files:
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
        else:
            print(f"Markdown file already exists: {markdown_path}")

        processed_count += 1
        if processed_count % 10 == 0:
            print(f"Markdowns created: {processed_count} of {total_count}")

    print(f"Finished creating markdowns for {total_count} pdf files")

create_markdown_files('../../rag/data')
