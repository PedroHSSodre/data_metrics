# My Data Metrics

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

- `GET http://localhost:8080/ping`

Exemplo com curl:

```bash
curl http://localhost:8080/ping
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
