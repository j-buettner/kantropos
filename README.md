# Kantropos

Monorepo with Webapp, API and LLM.

## Getting started

Clone the repository to your local machine with,

```sh
git clone git@gitlab.com:integral-learning/kantropos/kantropos.git
```

For local development there are the following requirements for each project:

- kantropos:
  - Docker (with Docker Compose)
  - a `.env` file containing an OpenAI key: `OPENAI_API_KEY=key-value`
- api: 
  - OpenJDK 17 (or higher)
  - Install dependencies with gradle??? (IntelliJ offered this)
- llm: 
  - Pyton 3.10 (or higher), with a virtual environment, installed at `<root>/llm/venv`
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

Starting all modules this way is not ideal if you want to make changes to the webapp as you have to rebuild the entire image. Refer to section [Live Reload](#live-reload) for more information.

### Data indexed by LLM

The LLM will index the files that are located in the `llm/data` directory (unless otherwise configured in `llm/config.py`). The PDFs that are currently used can be found in our Google Drive, for now the first 30 are used (sorted by name) i.e. from `2AIG7W9F.pdf` to `2Y6CJVHZ.pdf`.

#### Changes to the LLM dataset

If you want to change the set of data that is used by the LLM, it will have to be re-indexed. This can be done by removing the directory `<root>/llm/data_vector_store`. The containers should probably be stopped beforehand and started again afterward, `docker compose stop` and `docker compose start` respectively. 

### Live Reload

LLM uses live reload. For api you need to restart the docker

```sh
docker compose restart api
```

For the webapp you need to build the docker image again

```sh
docker compose up --build webapp
```

To avoid rebuilding the docker image whenever you make changes to the webapp, it is better to exclude the webapp from starting with docker and run the webapp separately with node (the traditional way). This does of course require that node is installed on the host system

```sh
# Optionally pass the --build and -d flag if desired
docker compose up llm api

# in a separate terminal (unless you provide -d in the command above)
cd webapp
npm run dev
```

The above would also work with just `docker compose up` but the frontend would be available twice. 
- The docker (read only version) on http://localhost:3000
- the `npm run dev` command will detect port 3000 being used and switch to port 3001, so it should be available on http://localhost:3001. This one has hot-reload available for code changes.
