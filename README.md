# Data Metrics

Projeto com backend em Node.js/Fastify, PostgreSQL e Redis, orquestrado com Docker Compose.

## Pre-requisitos

- Docker Desktop instalado
- Docker Compose habilitado (`docker compose`)

## Estrutura de execução

- `docker-compose.yml`: stack base
- `docker-compose.dev.yml`: override para desenvolvimento (live reload no backend)

## Como rodar

### 1) Subir stack base

```bash
docker compose up --build
```

Servicos e portas:

- Backend: `http://localhost:8080`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

### 2) Subir em modo desenvolvimento (com live reload)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Nesse modo, alteracoes em `backend/src` sao refletidas automaticamente no container.

## Validacao rapida da API

Com a stack em execucao:

- `POST http://localhost:8080/api/ingest`

Exemplo com curl:

```bash
curl -X POST http://localhost:8080/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": "checkout-api",
    "level": "info",
    "message": "Operation completed successfully",
    "timestamp": "2026-07-11T03:00:00.000Z",
    "metadata": {
      "responseTimeMs": 120,
      "region": "br-sul"
    }
  }'
```

Resposta esperada (201):

```json
{
  "status": "success",
  "id": "0197f7c9-5f29-7f50-bf91-b3dbccb7db85"
}
```

## Comandos uteis

Parar containers:

```bash
docker compose down
```

Parar e remover volumes (reset do banco):

```bash
docker compose down -v
```

Ver logs do backend:

```bash
docker compose logs -f backend
```

Rebuild somente do backend:

```bash
docker compose build backend
```

## Observacoes

- O backend realiza bind em `0.0.0.0`, permitindo acesso externo pela porta publicada no Docker.
- O frontend ainda nao esta habilitado no Compose (bloco comentado).
