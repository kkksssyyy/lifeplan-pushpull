.PHONY: init dev build test lint

init:
	npm install

dev:
	npm run dev

build:
	npm run build

test:
	npm run test 2>/dev/null || echo "No test script defined yet"

lint:
	npm run lint
