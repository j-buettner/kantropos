FROM python:3.13.9

ENV PYTHONUNBUFFERED=1

WORKDIR /corpus-updater

# Copy requirements first
COPY corpus-updater/requirements.txt .

# Install all needed packages specified in requirements.txt
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

COPY ./corpus-updater .

COPY ../wait-for-it.sh /usr/local/bin/wait-for-it.sh

CMD ["/usr/local/bin/wait-for-it.sh", "api:8080", "-t", "0", "--", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]
