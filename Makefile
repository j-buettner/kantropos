.ONESHELL:

.PHONY: all llm api webapp

all:
	make -j 3 llm api webapp

llm:
	cd llm/
	./venv/bin/python -m uvicorn main:app --env-file=.env  --reload

api:
	cd api/
	docker compose up -d
	./gradlew bootRun --console=plain

webapp:
	cd webapp/
	npm run dev

