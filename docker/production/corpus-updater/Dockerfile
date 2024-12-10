FROM python:3.12.3-slim

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY ./corpus-updater .

RUN pip install --no-cache-dir -r requirements.txt

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
