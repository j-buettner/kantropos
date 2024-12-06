FROM python:3.12.3

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

COPY ./requirements.txt .

RUN pip install -r requirements.txt

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]
