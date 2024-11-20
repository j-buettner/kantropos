# Kantropos

Monorepo with Webapp, API and RAG.

## Getting started

Clone the repository to your local machine with,

```sh
git clone git@gitlab.com:integral-learning/kantropos/kantropos.git
```

For local development there are the following requirements for each project:

- kantropos:
  - Docker (with Docker Compose)
  - a `db.env`, `qdrant.env` and `rag.env` in the root directory (see templates)
- api: 
  - OpenJDK 17 (or higher)
  - Install dependencies with gradle??? (IntelliJ offered this)
- rag: 
  - Pyton 3.10 (or higher), with a virtual environment, installed at `<root>/rag/venv`
  - Install dependencies from `requirements.txt`??? (IntelliJ offered this)
- webapp: 
  - NodeJS 20 (or higher), use a node manager such as [pnpm](https://pnpm.io/cli/env) or [nvm](https://github.com/nvm-sh/nvm?tab=readme-ov-file#usage) to easily switch between node versions
  - install dependencies from package.json, inside `<root>/webapp` run `npm install`

The root of the repository can be openend in IntelliJ Ultimate (or Community Edition), this way you can work on all projects from one editor. To achieve that one has to setup the modules correctly such that the correct SDKs are used for Java and Python (for Python setting up a virtual environment is also recommended).

Use docker compose to start all modules, e.g.

```sh
# This would run all 3 projects in parallel
# IMPORTANT!! Do not start docker compose with sudo 
docker compose up --build -d
```

### Data indexed by RAG

The RAG will index the files that are located in the `rag/data` directory (unless otherwise configured in `rag/config.py`). The PDFs that are currently used can be found in our Google Drive, for now the first 30 are used (sorted by name) i.e. from `2AIG7W9F.pdf` to `2Y6CJVHZ.pdf`.

#### Changes to the RAG dataset

If you want to change the set of data that is used by the RAG, it will have to be re-indexed. This can be done by setting `fill_db_from_scratch = True` in `rag/config.py`. Remember to set it back to `False` after re-indexing.

### Live Reload

Webapp and RAG use live reload. For api you need to restart the docker

```sh
docker compose restart api
```

### Deploying on Production

The production server was provided by MPI and lies behind a VPM with 2-factor authentication. To update Kantropos on the production server, you need to do the following steps manually:

#### Prerequirements

- Docker (with Docker Compose) is installed
- Ollama and the used models are installed
- The Caddy webserver is running
  - To check if the `webserver` container is running, use: 
    ```sh
    docker ps
    ```
  - If it isn't running, start with:
    ```sh
    docker compose -f /data/projects/kantropos/compose.caddy-proxy.yml up -d
    ```
  
#### Updating the Kantropos containers

- Merge `develop` into `main` to create the docker images and push them to gitlab
- Update files if required:
  - `.env` files:  update the `.env` files in the `/data/projects/kantropos` directory on the MPI server
  - Corpus: update the corpus files in `/data/projects/kantropos/corpus`
  - Compose files: replace the changed compose files in `/data/projects/kantropos`
- Log in to the gitlab registry:
  - If you haven't logged in to the gitlab registry yet, do so with:
    ```sh
    docker login registry.gitlab.com -u mpi-production -p <Kantropos GitLab deploy token>
    ```
  - You can find the token value in bitwarden. 
- Pull and restart the Kantropos containers
  ```sh
  docker compose -f /data/projects/kantropos/compose.yml -f /data/projects/kantropos/compose.staging.yml -f /data/projects/kantropos/compose.production.yml pull
  docker compose -f /data/projects/kantropos/compose.yml -f /data/projects/kantropos/compose.staging.yml -f /data/projects/kantropos/compose.production.yml up -d
  ```
- Clean up unused docker images
  ```sh
  docker image prune
  ```
