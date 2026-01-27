# Use official Python runtime as parent image
FROM python:3.13.9

ENV PYTHONUNBUFFERED=1

# Set working directory in container
WORKDIR /rag

# Copy requirements first
COPY rag/requirements.txt .

# Install all needed packages specified in requirements.txt
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

# Copy current directory contents into container at /rag
COPY ./rag .

COPY ./wait-for-it.sh /usr/local/bin/wait-for-it.sh

# Run main.py after corpus-updater is available
CMD ["/usr/local/bin/wait-for-it.sh", "corpus-updater:8001", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
