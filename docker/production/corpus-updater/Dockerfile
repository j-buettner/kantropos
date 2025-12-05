FROM python:3.13.9-slim

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY ./corpus-updater .

COPY ./wait-for-it.sh /usr/local/bin/wait-for-it.sh

RUN pip install --no-cache-dir -r requirements.txt

CMD ["/usr/local/bin/wait-for-it.sh", "api:8080", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
