# Kantropos

Monorepo with Webapp, API and LLM.

## Getting started

Clone the repository to your local machine with,

```sh
git clone git@gitlab.com:integral-learning/kantropos/kantropos.git
```

For local development there are the following requirements for each project:

- api: 
  - OpenJDK 17 (or higher)
  - Docker (with Docker Compose)
  - Install dependencies with gradle??? (IntelliJ offered this)
- llm: 
  - Pyton 3.10 (or higher), with a virtual environment, installed at `<root>/llm/venv`
  - Install dependencies from `requirements.txt`??? (IntelliJ offered this)
  - a `.env` file containing an OpenAI key: `OPENAI_API_KEY=key-value`
- webapp: 
  - NodeJS 20 (or higher), use a node manager such as [pnpm](https://pnpm.io/cli/env) or [nvm](https://github.com/nvm-sh/nvm?tab=readme-ov-file#usage) to easily switch between node versions
  - install dependencies from package.json, inside `<root>/webapp` run `npm install`

The root of the repository can be openend in IntelliJ Ultimate (or Community Edition), this way you can work on all projects from one editor. To achieve that one has to setup the modules correctly such that the correct SDKs are used for Java and Python (for Python setting up a virtual environment is also recommended).

To start all projects from the terminal one can use the provide `Makefile`, e.g.

```sh
# This would run all 3 projects in parallel
make

# Or use of one the targets to only start specific ones
#   provide a value for the j flag dependending on how many targets you want to run
make -j 3 webapp api llm
```

### Data indexed by LLM

The LLM will index the files that are located in the `llm/data` directory (unless otherwise configured in `llm/config.py`). The PDFs that are currently used can be found in our Google Drive, for now the first 30 are used (sorted by name) i.e. from `2AIG7W9F.pdf` to `2Y6CJVHZ.pdf`.
