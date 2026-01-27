FROM python:3.13.9-slim

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Copy requirements first
COPY corpus-updater/requirements.txt .
COPY corpus-updater/requirements_extended.txt .

# Install all needed packages specified in requirements_extended.txt
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements_extended.txt

COPY ./corpus-updater .

COPY ./wait-for-it.sh /usr/local/bin/wait-for-it.sh

CMD ["/usr/local/bin/wait-for-it.sh", "api:8080", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
