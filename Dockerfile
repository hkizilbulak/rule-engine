# --- Build stage ---
FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -o bin/rule-engine .

# --- Run stage ---
FROM alpine:3.19

WORKDIR /app

RUN apk add --no-cache wget ca-certificates

COPY --from=builder /app/bin/rule-engine .
COPY --from=builder /app/resource ./resource

EXPOSE 8080

ENTRYPOINT ["./rule-engine"]
