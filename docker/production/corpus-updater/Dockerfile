FROM python:3.12.3-slim

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

COPY ./corpus-updater .

RUN pip install --no-cache-dir -r requirements.txt

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
