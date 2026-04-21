# Backend — Developer Documentation

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Repository Structure](#2-repository-structure)
3. [Getting Started (Local Dev)](#3-getting-started-local-dev)
4. [Gateway (NestJS)](#4-gateway-nestjs)
5. [Agent Framework (Shared Python)](#5-agent-framework-shared-python)
6. [Adding a New Agent Module](#6-adding-a-new-agent-module)
7. [Adding a New Agent Microservice](#7-adding-a-new-agent-microservice)
8. [Knowledge Base (RAG)](#8-knowledge-base-rag)
9. [File Upload Flow](#9-file-upload-flow)
10. [Production Deployment](#10-production-deployment)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Tech Stack

| Layer | Technology |
|-------|-----------|
| API Gateway | NestJS 10, Apollo GraphQL, `@nestjs/microservices` |
| Message Bus | RabbitMQ 3 (`amqplib`, `amqp-connection-manager`) |
| Agent Runtime | Python 3.11+, `agno` framework, `pika` |
| Vector Database | PostgreSQL 16 + `pgvector` extension |
| File Storage | Amazon S3 |
| Containerisation | Docker, Docker Compose |

---

## 2. Repository Structure

```
Backend/
├── docker-compose.yml            # Production stack
├── docker-compose.dev.yml        # Dev overrides
├── docker-compose.frontend.yml   # Frontend container
├── init-databases.sql            # DB bootstrap (mounted in Postgres)
├── .env                          # Environment variables (never commit secrets)
│
├── Gateway/                      # NestJS GraphQL gateway
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── agentstore.json           # Static category/module catalogue
│   └── src/
│       ├── main.ts               # Bootstrap + SanitizedLogger
│       ├── app.module.ts         # Root module
│       ├── schema.gql            # Auto-generated GraphQL schema
│       ├── agent/                # Chat routing (resolver, service, DTOs)
│       ├── agentstore/           # Catalogue cache (resolver, service, types)
│       ├── config/               # Config factories (general, microservices)
│       ├── shared/               # MicroservicesModule (all RMQ clients)
│       └── s3/                   # S3 upload service
│
├── Shared/
│   ├── requirements.txt          # Shared Python deps (mounted in agents)
│   └── agentframework/           # Core Python library used by all agents
│       ├── services/
│       │   └── base_agent_service.py   # RabbitMQ consumer + message dispatcher
│       ├── utils/
│       │   ├── api_key_manager.py      # LLM key resolution & validation
│       │   ├── agent_router.py         # Module/agent routing table
│       │   ├── file_handler.py         # S3 download + content extraction
│       │   ├── knowledge.py            # pgvector ingestion & querying
│       │   ├── memory.py               # Conversation history helpers
│       │   ├── models.py               # LLM model factory (OpenAI/Mistral/Anthropic)
│       │   ├── storage.py              # Storage utilities
│       │   └── tools.py                # Shared tool utilities
│       └── builders/
│           └── message_builder.py      # Formats user messages for agno
│
└── Agents/
    ├── finance-agent/
    │   ├── Dockerfile
    │   ├── requirements.txt
    │   ├── main.py               # Entrypoint
    │   ├── config/
    │   │   └── agent_config.py   # API key requirements per module
    │   └── modules/
    │       ├── alm_module/
    │       │   ├── agents/       # Individual agent definitions
    │       │   ├── teams/        # Multi-agent team definitions
    │       │   ├── tools/        # Module-specific tools
    │       │   └── Knowledge/    # .md files loaded into pgvector
    │       └── … (18 modules total)
    ├── hr-agent/          (14 modules)
    ├── education-agent/   (7 modules)
    ├── realestate-agent/  (5 modules)
    ├── software-agent/    (6 modules)
    ├── model-agent/
    ├── healthcare-agent/
    └── marketing-agent/
```

---

## 3. Getting Started (Local Dev)

### Prerequisites

- Docker Desktop (or Docker Engine + Compose plugin)
- Node.js 20+ and npm (for Gateway development without Docker)
- Python 3.11+ (for agent development without Docker)
- An OpenAI or Mistral API key (users provide their own; you need one for local testing)

### Step 1 — Clone and configure

```bash
git clone https://github.com/TPuser31/AgentStore-Backend.git
cd AgentStore-Backend

# Copy the template and fill in your values
cp .env.example .env   # or create .env manually — see Environment Variables section
```

Minimum required `.env` for local development:

```env
RABBITMQ_URL=amqp://admin:admin123@rabbitmq:5672

RABBITMQ_FINANCE_QUEUE=finance_agent_queue
RABBITMQ_MODEL_QUEUE=model_agent_queue
RABBITMQ_EDUCATION_QUEUE=education_agent_queue
RABBITMQ_HR_QUEUE=hr_agent_queue
RABBITMQ_HEALTHCARE_QUEUE=healthcare_agent_queue
RABBITMQ_MARKETING_QUEUE=marketing_agent_queue
RABBITMQ_REALESTATE_QUEUE=realestate_agent_queue
RABBITMQ_SOFTWARE_QUEUE=software_agent_queue

POSTGRES_URL=postgresql://postgres:postgres@postgres:5432/postgres
EMBEDDER_TYPE=openai
USE_VECTOR_DB=true

# Server-side fallback keys (users can override per request)
OPENAI_API_KEY=sk-...
MISTRAL_API_KEY=...
ANTHROPIC_API_KEY=sk-ant-...

AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=eu-north-1
S3_BUCKET_NAME=...

EXA_API_KEY=...
SGAI_API_KEY=...
```

### Step 2 — Start the full stack

```bash
docker compose up -d
```

This starts: PostgreSQL, RabbitMQ, all agent microservices, and the Gateway.

First run will:
1. Build all Docker images (takes a few minutes)
2. Create databases via `init-databases.sql`
3. Each agent loads its knowledge base into pgvector on first start

### Step 3 — Verify everything is healthy

```bash
docker ps
# All containers should show (healthy) after ~60 seconds

# Gateway GraphQL playground
open http://localhost:4000/graphql

# RabbitMQ management UI
open http://localhost:15672   # user: admin / pass: admin123
```

### Step 4 — Run Gateway in watch mode (optional, for Gateway development)

```bash
cd Gateway
npm install
npm run start:dev
```

The dev server hot-reloads on TypeScript changes. It still requires RabbitMQ and agents running via Docker Compose.

### Step 5 — Run a single agent locally (optional)

```bash
cd Agents/finance-agent
pip install -r requirements.txt

# Requires rabbitmq running
python main.py
```

---

## 4. Gateway (NestJS)

### Module overview

| Module | File | Purpose |
|--------|------|---------|
| `AppModule` | `app.module.ts` | Root; wires ConfigModule, GraphQL, all feature modules |
| `MicroservicesModule` | `shared/microservices.module.ts` | Registers all 8 RabbitMQ `ClientProxy` tokens |
| `AgentModule` | `agent/` | `chatWithAgent` mutation, `listAgents`, file upload endpoint |
| `AgentStoreModule` | `agentstore/` | Cached agent catalogue, category/module queries |
| `S3Module` | `s3/` | `POST /api/upload` — uploads files to S3, returns path |

### Caching strategy

The `AgentStoreService` implements **stale-while-revalidate**:

```
Request comes in
│
├─ Cache fresh (age < 24h)     → return immediately
├─ Cache stale (< 24h + 30min) → return stale data + refresh in background
└─ No cache / too old          → block and fetch live, then return
```

On Gateway startup (`onModuleInit`), `warmUpCache()` runs in the background so the first real user request hits warm cache. The cache is also persisted to `/tmp/agentstore-cache.json` so it survives Gateway restarts.

### Adding a GraphQL field

1. Add a TypeScript class with `@ObjectType()` and `@Field()` decorators in the relevant `*.dto.ts`.
2. Add the resolver method with `@Query()` or `@Mutation()` in the resolver.
3. Add business logic in the service.
4. Run `npm run build` — `schema.gql` is auto-generated from decorators.

### Credential safety

`main.ts` registers a `SanitizedLogger` that redacts any `amqp://user:pass@`, `redis://user:pass@`, or `postgres://user:pass@` patterns from all NestJS log output before it reaches stdout.

---

## 5. Agent Framework (Shared Python)

All agent microservices share the code in `Shared/agentframework/`. It is mounted at container runtime via a Docker volume bind.

### `base_agent_service.py`

This is the heart of every agent. When `main.py` in an agent calls `BaseAgentService`, it:

1. Connects to RabbitMQ and declares the service's queue.
2. Starts consuming with `basic_consume`.
3. For each incoming message (`_on_message`):
   - **`agent.list` / `module.list` / `ping`** → handled inline, replied immediately, acked.
   - **`agent.chat`** → acked immediately; a daemon thread opens a fresh RabbitMQ connection, runs `handle_chat`, and publishes the reply. This ensures slow LLM calls never block list requests.
   - **Stale messages** → if `publishedAt` is older than 10 minutes, the message is discarded silently.

### `api_key_manager.py`

Resolves API keys in this priority order:
1. Keys passed by the user in the request payload (`apiKeys` field).
2. Server environment variables (fallback).

Server-side tool keys (`exa`, `sgai`, `google`, `github`, `airtable`) are always read from the server environment and are never expected from the user.

### `knowledge.py`

On first run, ingests all `.md` files from the module's `Knowledge/` folder into the pgvector database using the configured embedder. Subsequent queries use semantic similarity search to retrieve relevant context passages.

### `file_handler.py`

When a chat request includes `filePaths` (S3 paths), this module downloads the files, extracts their content (CSV, JSON, plain text, etc.), and appends the content to the agent's context before calling the LLM.

---

## 6. Adding a New Agent Module

A "module" groups related agents inside a microservice (e.g. `alm_module` inside `finance-agent`).

### Step 1 — Create the module folder

```
Agents/finance-agent/modules/my_new_module/
├── __init__.py
├── agents/
│   ├── __init__.py
│   └── my_agent.py
├── teams/
│   └── __init__.py
├── tools/
│   └── __init__.py
└── Knowledge/
    └── my_knowledge.md      # optional RAG content
```

### Step 2 — Define your agent (`agents/my_agent.py`)

```python
from agno.agent import Agent
from agno.models.openai import OpenAIChat

def create_my_agent(model=None):
    return Agent(
        name="My Agent",
        agent_id="my-agent-id",
        model=model or OpenAIChat(id="gpt-4o"),
        description="What this agent does.",
        instructions=["Instruction 1", "Instruction 2"],
        tools=[],   # add agno tools here
        markdown=True,
    )
```

### Step 3 — Register the module

In `modules/__init__.py` (or the service's `main.py`), add:

```python
from .my_new_module.agents.my_agent import create_my_agent

# In the module registry dict:
"my_new_module": {
    "module_name": "My New Module",
    "agents": {
        "my-agent-id": create_my_agent,
    },
}
```

### Step 4 — Add to `agentstore.json` (Gateway)

Open `Gateway/agentstore.json` and add the module under the appropriate category so it appears in the frontend.

### Step 5 — Restart the agent service

```bash
docker compose restart finance-agent
```

---

## 7. Adding a New Agent Microservice

To add an entirely new domain (e.g. `legal-agent`):

1. **Create `Agents/legal-agent/`** with `Dockerfile`, `requirements.txt`, `main.py`, `config/`, and `modules/`.
2. **Add to `docker-compose.yml`** — copy an existing agent block, change the service name, image name, queue env var, and volume mounts.
3. **Add `.env` variable** `RABBITMQ_LEGAL_QUEUE=legal_agent_queue`.
4. **Register in Gateway `MicroservicesModule`** — add a new `ClientProxy` token `LEGAL_SERVICE` in `shared/microservices.module.ts`.
5. **Inject in `AgentService`** — add `@Inject('LEGAL_SERVICE')` and wire it in `getServiceClient()` and `listAllAgents()`.
6. **Add to `agentstore.json`** — define the new category and its modules.

---

## 8. Knowledge Base (RAG)

The knowledge base uses **pgvector** for semantic search (Retrieval-Augmented Generation).

### How it works

1. Place `.md` files in `modules/<module_name>/Knowledge/`.
2. When the agent service starts with `USE_VECTOR_DB=true`, `knowledge.py` reads those files, splits them into chunks, generates embeddings using `EMBEDDER_TYPE`, and stores them in a dedicated pgvector table.
3. When a user sends a message, the agent queries pgvector for the top-k most semantically similar chunks and injects them into the system prompt before calling the LLM.

### Supported embedders

| `EMBEDDER_TYPE` | Model used | Notes |
|----------------|-----------|-------|
| `openai` | `text-embedding-3-small` | Requires `OPENAI_API_KEY` |
| `ollama` | Configurable local model | Requires local Ollama server |

### Updating knowledge content

1. Edit or replace the `.md` files in the `Knowledge/` folder.
2. Restart the agent service — the embeddings are re-ingested on startup.

---

## 9. File Upload Flow

```
1. Frontend sends POST /api/upload (multipart/form-data)
2. Gateway S3Service uploads to S3, returns { filePath: "s3://bucket/key" }
3. Frontend passes filePath in chatWithAgent mutation
4. Gateway forwards filePath in agent.chat payload
5. Agent FileHandler downloads file from S3
6. Content is extracted and prepended to the conversation context
7. LLM responds with context-aware answer
```

### Supported file types

- `text/plain` (`.txt`)
- `text/csv` (`.csv`) — parsed as structured data
- `application/json` (`.json`)
- Extensible via `file_handler.py`

---

## 10. Production Deployment

### First-time setup

```bash
# On the EC2 instance
git clone https://github.com/TPuser31/AgentStore-Backend.git /home/ubuntu/talent-performers/Backend
cd /home/ubuntu/talent-performers/Backend
cp .env.example .env   # fill in production values
docker compose up -d --build
```

### Deploying changes

```bash
# From your local machine — sync changed source files
rsync -az --exclude node_modules --exclude dist \
  -e "ssh -i TP-Prod.pem" \
  ./Gateway/src/ ubuntu@<server-ip>:/home/ubuntu/talent-performers/Backend/Gateway/src/

# On the server — rebuild and restart only the changed service
docker compose build gateway
docker compose up -d gateway
```

### Rolling update (zero downtime for other services)

Because each service is independent, you can rebuild and restart one service at a time without affecting the others. The Gateway's stale-while-revalidate cache ensures users still see agent data during a brief Gateway restart.

### Checking health

```bash
docker ps                          # all services and their health status
docker logs <service> --tail 50    # recent logs
docker stats                       # CPU/memory usage
df -h                              # disk usage
```

---

## 11. Troubleshooting

### 0 categories shown on frontend

1. Check Gateway is running: `docker ps --filter name=gateway`
2. Check Gateway logs: `docker logs gateway --tail 30`
3. If Gateway is crash-looping, look for TypeScript errors or RabbitMQ connection errors.
4. If Gateway is healthy but returns empty data, check that at least one agent service is running and connected to RabbitMQ.
5. Force a cache refresh: `docker restart gateway` — `onModuleInit` will warm the cache on startup.

### Agent not responding to chat

1. Check the agent is running: `docker ps --filter name=<agent-service>`
2. Check agent logs: `docker logs <agent-service> --tail 30`
3. If the agent was processing a long request and blocked, purge its queue:
   ```bash
   docker exec rabbitmq rabbitmqctl purge_queue <queue_name>
   docker restart <agent-service>
   ```

### RabbitMQ ECONNREFUSED on Gateway start

This is normal during cold start — the Gateway reconnects automatically every 5 seconds. Wait 10–15 seconds and check again.

### `PRECONDITION_FAILED - reply consumer cannot acknowledge`

This error means `noAck: false` was set on a RabbitMQ client. Never set `noAck` in `microservices.module.ts` — NestJS's reply-to consumer requires auto-ack.

### Knowledge base not loading

1. Ensure `USE_VECTOR_DB=true` in the agent's environment.
2. Ensure `POSTGRES_URL` is reachable from the agent container.
3. Ensure `EMBEDDER_TYPE` is set and the corresponding API key is available.
4. Check agent startup logs for `knowledge` errors.

### Build hanging (Python agents)

If `docker compose build` hangs for a Python agent, it may be installing a very large package (e.g. `scrapegraphai`). You can install it directly into the running container as a workaround:

```bash
docker exec -it <container-name> pip install --no-cache-dir <package>
```
