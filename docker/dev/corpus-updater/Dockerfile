FROM python:3.12.3

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

COPY ./corpus-updater .

COPY ../wait-for-it.sh /usr/local/bin/wait-for-it.sh

RUN pip install -r requirements.txt

CMD ["/usr/local/bin/wait-for-it.sh", "api:8080", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]
