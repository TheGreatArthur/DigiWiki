.PHONY: install dev test lint build
install: ; npm ci
dev: install ; npm run dev
test: ; npm run test:coverage
lint: ; npm run lint
build: ; npm run build
