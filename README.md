# Kantropos

Monorepo with Webapp, API and RAG and Corpus Updater.

## Getting started

Clone the repository to your local machine with,

```sh
git clone git@gitlab.com:integral-learning/kantropos/kantropos.git
```

For local development there are the following requirements for each project:

- kantropos:
  - Docker (with Docker Compose)
  - a `db.env`, `qdrant.env`, `rag.env`, `keycloak.env`, `academiccloud.env`, `corpora.yml` and `config.yml` in the root directory (see templates)
  - a `corpora` directory containing a corpus (see [Data indexed by the Corpus Updater](#data-indexed-by-the-corpus-updater)). You can use the `Sample_corpus` in our [Google Drive](https://drive.google.com/drive/folders/1ioOBuir7jwsHuyc0jlKUCnXa1op8y3o9). Make sure to put the same name of the corpus you want to use into the `config.yml` under `retrieval` > `corpus`
- api: 
  - OpenJDK 17 (or higher)
  - Install dependencies with gradle??? (IntelliJ offered this)
- rag: 
  - Python 3.10 (or higher), with a virtual environment, installed at `<root>/rag/venv`
  - Install dependencies from `requirements.txt`??? (IntelliJ offered this)
- corpus-updater:
  - Python 3.10 (or higher), with a virtual environment, installed at `<root>/corpus-updater/venv`
  - Install dependencies from `requirements.txt`
- webapp: 
  - NodeJS 20 (or higher), use a node manager such as [pnpm](https://pnpm.io/cli/env) or [nvm](https://github.com/nvm-sh/nvm?tab=readme-ov-file#usage) to easily switch between node versions
  - install dependencies from package.json, inside `<root>/webapp` run `npm install`
  - Check the README.md of the webapp for more details on the available run scripts.
- ollama:
  - To use ollama running on `gpu.mumie.net`, you need ssh access to that server
  - When using docker desktop:
    - Set all `base_url` values in the `config.yml` to:
      ```bash
      base_url: "http://host.docker.internal:11435"
      ```
    - Start ssh tunneling/port forwarding with:
      ```bash
      ssh -N -L 11435:127.0.0.1:11434 root@gpu.mumie.net
      ```
  - When using docker without docker desktop:
    - Add your IP address to the whitelist on the gpu server (see [#2644](https://tree.taiga.io/project/integral-learning/us/2644))
    - Set all `base_url` values in the `config.yml` to:
      ```bash
      base_url: "http://gpu.mumie.net:11434"
      ```

The root of the repository can be opened in IntelliJ Ultimate (or Community Edition), this way you can work on all projects from one editor. To achieve that one has to set up the modules correctly such that the correct SDKs are used for Java and Python (for Python setting up a virtual environment is also recommended).

Use docker compose to start all modules, e.g.

```sh
# This would run all 3 projects in parallel
# IMPORTANT!! Do not start docker compose with sudo 
docker compose up --build -d
```
A locally running Keycloak instance will be used as the IDP. It is running on port 9090.
The Keycloak admin password is defined in `keycloak.env`. When starting the Keycloak container for the first time, 
a realm and a *test* user will be automatically created by importing `keycloak.development.json`. You will also 
find the credentials of the Kantropos *test* user there.

### Data indexed by the Corpus Updater

If no collection exists on startup, RAG will trigger the Corpus Updater.
The Corpus Updater will index the files that are located in the `corpora` directory configured in the `config.yml`.
The metadata to a pdf is extracted from the `metadata.bib` in the corpus directory and updated in the postgres database. 
You can find the corpus used on staging (`sample-corpus`) and corresponding `metadata.bib` in our Google Drive.

You can manually embed or update the indexed files:
- access the `kantropos-corpus-updater` container (`kantropos-dev-corpus-updater` on develop):
  ```sh
  docker exec -it kantropos-corpus-updater bash
  ```
- create the markdown files:
  ```sh
  curl -X POST "http://localhost:8001/markdowns/{corpus}"
  ```
  You need to explicitly set the `corpus` for which you want to create the markdown files.
- embed the corpus:
  ```sh
  curl -X POST "http://localhost:8001/embeddings/{corpus}?embed_model_name=OpenAIEmbedding&sync_mode=REPLACE"
  ```
  You need to explicitly set the `corpus` for which you want to trigger the embedding. 
  All query parameters (after `?`) can be omitted, if you want to use the default values. 
  The available parameters are:
  - `base_url: str`,
  - `model_name: str`,
  - `embed_batch_size: int`,
  - `chunk_size: int`,
  - `chunk_overlap: int`, and
  - `sync_mode: SyncMode`, where either `INSERT`, `UPSERT` or `REPLACE` are possible sync modes.
  
  You can find the default values and descriptions in the `config.yml`.
- update the metadata: You can update the metadata of a specific corpus without triggering the embedding:
  ```sh
  curl -X POST "http://localhost:8001/metadata/{corpus}"
  ```

### Remote Debugging (api)
In order to debug the kantropos-api running in the docker container *kantropos-dev-api*, you need to use remote debugging.  
**IntelliJ:**
* Open *edit Run/Debug configurations dialog*
* Click on "Edit Configurations..."
* Add a configuration (+)
* Select *Remote JVM Debug*
* Set the port to 8095.

### Live Reload

Webapp, RAG and the Corpus Updater use live reload. For Api you need to restart the docker

```sh
docker compose restart api
```

### Deploying on Production

The production server was provided by MPI and lies behind a VPM with 2-factor authentication. To update Kantropos on the production server, you need to do the following steps manually (do the same for UoL production):

#### Prerequirements

- Docker (with Docker Compose) is installed
- Ollama and the used models are installed
- The Caddy webserver is running
  - To check if the `webserver` container is running, use: 
    ```sh
    docker ps
    ```
  - If it isn't running, check if `reverse_proxy` network exists with:
    ```sh
    docker network ls
    ```
  - If the network doesn't exist, create it with:
    ```sh
    docker network create reverse_proxy
    ```
  - create the `webserver` container with:
    ```sh
    docker compose -f /data/projects/kantropos/compose.caddy-proxy.yml up -d
    ```
  
#### Updating the Kantropos containers

- Merge `develop` into `main` to create the docker images and push them to gitlab
- Update files if required:
  - `.env` files, `corpora.yml` and `config.yml`:  update the `.env` files, `corpora.yml` and `config.yml` in the `/data/projects/kantropos` directory on the production server
  - Corpus: update the corpus files in `/data/projects/kantropos/corpora` (see [#2143](https://tree.taiga.io/project/integral-learning/us/2143?milestone=413556) for updating the corpus on staging)
  - Compose files: replace the changed compose files in `/data/projects/kantropos`
- Log in to the gitlab registry:
  - If you haven't logged in to the gitlab registry yet, do so with:
    ```sh
    docker login registry.gitlab.com -u <username> -p <Kantropos GitLab deploy token>
    ```
  - Use `mpi-production` or `uol-production` as username depending on the server you're working on.
  - You can find the token values in bitwarden. 
- Pull and restart the Kantropos containers (replace `compose.production-mpi.yml` with `compose.production-uol.yml` on the UoL server)
  ```sh
  docker compose -f /data/projects/kantropos/compose.yml -f /data/projects/kantropos/compose.staging.yml -f /data/projects/kantropos/compose.production.yml -f /data/projects/kantropos/compose.production-mpi.yml pull
  docker compose -f /data/projects/kantropos/compose.yml -f /data/projects/kantropos/compose.staging.yml -f /data/projects/kantropos/compose.production.yml -f /data/projects/kantropos/compose.production-mpi.yml up -d
  ```
- Clean up unused docker images
  ```sh
  docker image prune
  ```

#### Setup database backup - postgres

We use a postgres-backupper service on production to regularly create the postgres backups.
The backups are stored in `/data/projects/kantropos/backups/db` and `/data/projects/kantropos/backups/keycloak-db`.
The backupper needs writing permissions in those directories to store the backups there.
```sh
sudo chown -R 999:999 /data/projects/kantropos/backups/db
sudo chown -R 999:999 /data/projects/kantropos/backups/keycloak-db
```

#### Setup database backup - qdrant

To back up the qdrant storage, you can use the script `utils/backup_qdrant.sh`.
It creates a backup of the qdrant storage and saves it to the specified directory.
The script checks for changes in the storage and only creates a new backup, if there are changes.
This is useful, if you want to back up the storage periodically, but don't want to create a new backup every time.
The script also removes old backups, so you don't have to worry about that.
To use the script, you need to specify the `CONTAINER_NAME` and the `BACKUP_DIR` in the script.
For periodic automatic backups, you can add a cronjob to your crontab (`crontab -e`) like this:
```sh
0 2 * * * /path/to/backup_qdrant.sh
```
This will run the script every day at 2am.

> The command `crontab -e` edits the cron table of the current user.
> On MPI and UoL production only the root user has writing permissions in the backup directories.
> Use `sudo EDITOR=vim crontab -e` instead!


## GPU Support

To enable **NVIDIA GPU support**, make sure the
[nvidia-container-toolkit](https://github.com/NVIDIA/nvidia-container-toolkit/blob/main/README.md)
is installed and use the following command:

GPU support is configured per service in docker-compose.yml.
Add the following section to each container that should use the GPU:
```bash
deploy:
  resources:
    reservations:
      devices:
        - driver: nvidia
          device_ids: ["0"]
          capabilities: [gpu]
```
Depending on the GPU architecture, the required configuration may differ; this setup has been tested with an NVIDIA A16.
  
### Database migration
Api uses Flyway as a database migration tool. 
Whenever you make a change to the Api, that requires changes in the database structure, you need to create a migration script,
that does those changes.
Our migration scripts lie inside `api/src/main/resources/db/migration`.
For the general naming convention, have a look at the [Flyway documentation](https://flywaydb.org/documentation/migrations#naming).
The version should follow semantic versioning, but omit the major element. Thus, the first
number gets increased, when you implement a new feature and the second one gets increased, when you make a bugfix.  
To avoid typing all the SQL by hand, you can generate the SQL script, from all JPA Entities, by starting the api WebApplication
with the spring profile `schemageneration`. This creates the script `api/build/generated-schema/schema.sql`.
Keep in mind, that the generated SQL gets appended to this file, so better delete it, if present, before generating a new one.
The easiest way to trigger schema generation is by running
```sh
docker compose -f compose.yml -f compose.override.yml -f compose.schemageneration.yml up -d
```
This starts all containers in development like usual but additionally creates the `schema.sql`.
