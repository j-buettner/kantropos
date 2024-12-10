# Use official Python runtime as parent image
FROM python:3.12.3

ENV PYTHONUNBUFFERED=1

# Set working directory in container
WORKDIR /rag

# Copy current directory contents into container at /rag
COPY ./rag .

COPY ./wait-for-it.sh /usr/local/bin/wait-for-it.sh

# Install all needed packages specified in requirements.txt
RUN pip install -r requirements.txt

# Run main.py after corpus-updater is available
CMD ["/usr/local/bin/wait-for-it.sh", "corpus-updater:8001", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
