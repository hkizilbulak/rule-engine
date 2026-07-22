.PHONY: build run docker-build docker-up docker-down docker-logs migrate-up migrate-down test clean

APP_NAME=rule-engine
BINARY=bin/$(APP_NAME)

## Build binary locally
build:
	go build -o $(BINARY) .

## Run locally (requires local postgres)
run: build
	./$(BINARY)

## Build Docker image
docker-build:
	docker build -t $(APP_NAME):latest .

## Start all services (postgres + liquibase + app)
docker-up:
	docker compose up --build -d

## Stop all services
docker-down:
	docker compose down

## Stop and remove volumes
docker-clean:
	docker compose down -v

## Follow app logs
docker-logs:
	docker compose logs -f app

## Follow all logs
docker-logs-all:
	docker compose logs -f

## Run tests
test:
	go test ./...

## Tidy modules
tidy:
	go mod tidy

## Clean binary
clean:
	rm -rf bin/

## Only start postgres + liquibase (for local dev)
infra-up:
	docker compose up postgres liquibase -d

## Health check
health:
	curl -s http://localhost:8080/healthcheck | jq .

## Reload rules
reload:
	curl -s http://localhost:8080/api/v1/campaigns/rules/reload | jq .

## List rules
list-rules:
	curl -s http://localhost:8080/api/v1/campaigns/rules | jq .
