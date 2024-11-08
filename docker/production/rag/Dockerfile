# Use official Python runtime as parent image
FROM python:3.12.3-slim

ENV PYTHONUNBUFFERED=1

# Set working directory in container
WORKDIR /rag

# Copy current directory contents into container at /rag
COPY ./rag .

# Install all needed packages specified in requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Run main.py when container launches
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
