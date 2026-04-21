# TalentPerformers — AgentStore · Full System Documentation

> **Production URL:** https://talentperformer.com  
> **Repo (Backend):** https://github.com/TPuser31/AgentStore-Backend  
> **Repo (Frontend):** https://github.com/TPuser31/AgentStore-Front

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Design Principles](#3-design-principles)
4. [Service Map](#4-service-map)
5. [Data Flow — End to End](#5-data-flow--end-to-end)
6. [Security Model](#6-security-model)
7. [Deployment Infrastructure](#7-deployment-infrastructure)
8. [Environment Variables Reference](#8-environment-variables-reference)

---

## 1. Project Overview

AgentStore is a multi-tenant AI agent platform. Users browse a catalogue of domain-specific AI agents (Finance, HR, Real Estate, Software Engineering, Education, Healthcare, Marketing), configure them with their own LLM API keys, and interact through a chat interface.

Each domain lives in its own independently deployable Python microservice. The frontend is a Next.js 15 application. A NestJS GraphQL gateway sits in between, routing requests to the correct microservice via RabbitMQ.

---

## 2. High-Level Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                         Internet / CDN                        │
└───────────────────────────┬───────────────────────────────────┘
                            │ HTTPS (443)
                ┌───────────▼───────────┐
                │   Next.js Frontend    │  Port 3000
                │  (Standalone Docker)  │
                └───────────┬───────────┘
                            │ HTTP/GraphQL
                ┌───────────▼───────────┐
                │    NestJS Gateway     │  Port 4000
                │  GraphQL + REST API   │
                └───┬───────────────┬───┘
                    │               │
          RabbitMQ RPC          Amazon S3
                    │           (file uploads)
        ┌───────────▼────────────────────────────────┐
        │              RabbitMQ Broker                │  Port 5672
        │           (amqp://rabbitmq:5672)            │
        └──┬──────┬──────┬──────┬──────┬──────┬──────┘
           │      │      │      │      │      │
     ┌─────▼─┐ ┌──▼──┐ ┌─▼───┐ ┌─▼──┐ ┌─▼──┐ ┌─▼────────┐
     │finance│ │ hr  │ │edu  │ │real│ │soft│ │model/hc/ │
     │-agent │ │agent│ │agent│ │est.│ │ware│ │marketing │
     └───┬───┘ └──┬──┘ └──┬──┘ └─┬──┘ └─┬──┘ └────┬─────┘
         └────────┴────────┴──────┴──────┴──────────┘
                            │
               ┌────────────▼────────────┐
               │   PostgreSQL + pgvector │  Port 5432
               │  (vector knowledge DBs) │
               └─────────────────────────┘
```

### Component Roles

| Component | Technology | Responsibility |
|-----------|-----------|----------------|
| **Frontend** | Next.js 15, React 18, Tailwind, TypeScript | UI, ISR pages, GraphQL queries via `fetch` |
| **Gateway** | NestJS, Apollo GraphQL, `@nestjs/microservices` | Single entry point, routing, caching, file uploads |
| **RabbitMQ** | `rabbitmq:3-management` | Async RPC message bus between Gateway and agents |
| **Agent microservices** | Python, `agno` framework, `pika` | Domain logic, LLM calls, knowledge base queries |
| **PostgreSQL + pgvector** | `pgvector/pgvector:pg16` | Relational data + vector embeddings for RAG |
| **Amazon S3** | AWS S3 | Persistent file storage for user uploads |

---

## 3. Design Principles

### 3.1 Domain Isolation
Each business domain (Finance, HR, etc.) is an independent Python microservice. A bug or overload in one agent cannot crash another. Services are independently restartable, buildable, and deployable.

### 3.2 Non-Blocking Message Processing
Every agent service uses a **two-thread model**:
- The **main thread** runs the `pika` RabbitMQ consumer loop. It handles `agent.list`, `module.list`, and `ping` messages **synchronously and immediately** — these are fast metadata calls.
- When an `agent.chat` message arrives, the message is **acknowledged immediately** (freeing the queue) and dispatched to a **daemon thread** that opens its own RabbitMQ connection to publish the reply. This means slow LLM calls never block the agent discovery mechanism.

### 3.3 Gateway Resilience (Stale-While-Revalidate)
The Gateway caches agent metadata with a **24-hour TTL** and a **30-minute stale grace window**. On cold start, it warms the cache from disk (`/tmp/agentstore-cache.json`). A failed or slow agent microservice never makes the frontend show 0 categories.

### 3.4 User-Provided API Keys
LLM API keys (OpenAI, Mistral, Anthropic) are **never stored on the server**. They are passed per-request by the frontend, validated by `APIKeyManager`, and temporarily injected as environment variables only for the duration of that agent call. Server-side tool keys (Exa, ScrapGraph, Airtable) are injected from the server environment at runtime.

### 3.5 Stale Message Discard
Any `agent.chat` message older than **10 minutes** (determined by a `publishedAt` timestamp injected by the Gateway) is silently discarded without processing. This prevents message queue backlogs from causing stale responses after restarts.

### 3.6 Credential Safety in Logs
The Gateway uses a `SanitizedLogger` (wrapping NestJS's `ConsoleLogger`) that automatically redacts credentials from AMQP, Redis, and PostgreSQL connection strings before they reach any log output.

### 3.7 Knowledge Base (RAG)
Each agent module can declare a `Knowledge/` folder containing `.md` files. On startup the `agentframework` ingests these into **pgvector** using the configured embedder (`EMBEDDER_TYPE`). Agents query this vector store to provide grounded, domain-specific answers.

---

## 4. Service Map

### Backend Microservices

| Service | Queue | Modules |
|---------|-------|---------|
| `finance-agent` | `finance_agent_queue` | ALM, Accounting, Actuary, Consolidation, CSRD, ESG, Forward-Looking, IFRS17/Solvency2, Inventory Actuary, ISR, Life/Health, Product Design, Reporting, Structural Risk, Tax, Treasurer |
| `hr-agent` | `hr_agent_queue` | Compliance, DEI, Employee Relations, Feedback, HR Support, L&D, Offboarding, Onboarding, Payroll, Performance, Recruitment, Strategic Workforce, Wellbeing, Workforce Planning |
| `education-agent` | `education_agent_queue` | Academic Support, Admin Tasks, Communication, Curriculum, Enrollment, Learning, Resource Management |
| `realestate-agent` | `realestate_agent_queue` | Client Relations, Legal Compliance, Property Management, Property Valuation, Transaction Management |
| `software-agent` | `software_agent_queue` | Code Quality, DevOps, Documentation, Project Management, Security, Testing |
| `model-agent` | `model_agent_queue` | Shared model utilities |
| `healthcare-agent` | `healthcare_agent_queue` | (stub) |
| `marketing-agent` | `marketing_agent_queue` | (stub) |

### Gateway Endpoints

| Endpoint | Type | Description |
|----------|------|-------------|
| `POST /graphql` | GraphQL | All queries and mutations |
| `POST /api/upload` | REST | File upload to S3 |

### Key GraphQL Operations

| Operation | Type | Description |
|-----------|------|-------------|
| `agentStore` | Query | Full catalogue: categories → modules → agents |
| `agentsByCategory` | Query | Agents filtered by category |
| `agentsByModule` | Query | Agents filtered by module |
| `chatWithAgent` | Mutation | Send a message to a specific agent |
| `listAgents` | Query | Raw agent list for a given service type |

---

## 5. Data Flow — End to End

### 5.1 Browsing the Agent Catalogue

```
Browser → Frontend (SSR/ISR)
  → fetch POST /graphql  { query: agentStore }
  → Gateway AgentStoreService
      → check in-memory cache (24h TTL)
          HIT  → return immediately
          MISS → send RPC agent.list to all microservices (parallel, 15s timeout)
               → each agent replies with module/agent metadata
               → merge, cache, persist to /tmp/agentstore-cache.json
               → return to Frontend
  → Frontend renders categories/agents
```

### 5.2 Chatting with an Agent

```
Browser → SimulateClient (React)
  → fetch POST /graphql  { mutation: chatWithAgent(agentId, moduleId, message, apiKeys) }
  → Gateway AgentService
      → adds publishedAt timestamp
      → ClientProxy.send('agent.chat', payload) to correct queue
      → RabbitMQ delivers to agent microservice
  → Agent _on_message (main thread)
      → validates publishedAt (discard if > 10 min)
      → ack message immediately
      → spawn daemon thread
  → Daemon thread
      → APIKeyManager validates user API keys
      → resolves module/agent from moduleId/agentId
      → loads knowledge context (pgvector RAG)
      → builds message (MessageBuilder)
      → calls agno team or agent with LLM
      → publishes response to RabbitMQ reply-to queue
  → Gateway receives response
  → returns { success, response } to Frontend
  → SimulateClient renders answer
```

### 5.3 File Upload

```
Browser → upload form
  → POST /api/upload (multipart)
  → Gateway S3Service → stores in S3
  → returns filePath
  → filePath passed in subsequent chatWithAgent mutation
  → Agent FileHandler downloads file from S3, extracts content
```

---

## 6. Security Model

| Concern | Approach |
|---------|----------|
| **CORS** | Production: only `talentperformer.com` and `www.talentperformer.com`; Dev: all origins |
| **LLM API Keys** | Never stored; passed per-request; validated before use; not logged |
| **Connection string credentials** | Redacted from all Gateway logs by `SanitizedLogger` |
| **Server-side tool keys** | Stored in server `.env` only; never returned to frontend |
| **S3 access** | AWS credentials in server environment only |
| **RabbitMQ** | Internal Docker bridge network only; not exposed externally |
| **PostgreSQL** | Internal Docker bridge network only; not exposed externally |
| **Stale messages** | 10-minute TTL on queued chat messages |

---

## 7. Deployment Infrastructure

- **Provider:** AWS EC2 (Ubuntu)
- **Root disk:** 30 GB (OS + application code)
- **Data disk:** 50 GB EBS volume mounted at `/mnt/data2`
  - Docker root (`/var/lib/docker`) → symlinked to `/mnt/data2/docker`
  - PostgreSQL data → symlinked to `/mnt/data2/postgres`
- **Reverse proxy / TLS:** Nginx + Let's Encrypt (Certbot), terminating HTTPS at 443
- **Container orchestration:** Docker Compose (`docker-compose.yml`)
- **Frontend container:** runs separately via `docker-compose.frontend.yml` (`talentperformer-frontend`)

### Quick production commands

```bash
# SSH to server
ssh -i TP-Prod.pem ubuntu@16.171.4.214

# View all container statuses
docker ps

# Rebuild and restart a specific service
cd /home/ubuntu/talent-performers/Backend
docker compose build <service-name>
docker compose up -d <service-name>

# View logs
docker logs <service-name> --tail 50 -f

# Restart everything
docker compose up -d
```

---

## 8. Environment Variables Reference

### LLM & AI

| Variable | Description | Where used |
|----------|-------------|-----------|
| `OPENAI_API_KEY` | Server-side OpenAI key (fallback) | All agent services |
| `MISTRAL_API_KEY` | Server-side Mistral key (fallback) | All agent services |
| `ANTHROPIC_API_KEY` | Server-side Anthropic key (fallback) | All agent services |
| `EMBEDDER_TYPE` | `openai` or `ollama` — which embedder for pgvector | All agent services |
| `EXA_API_KEY` | Exa web search API | All agent services |
| `SGAI_API_KEY` | ScrapGraph AI | All agent services |

### Infrastructure

| Variable | Description |
|----------|-------------|
| `RABBITMQ_URL` | Full AMQP URL, e.g. `amqp://user:pass@rabbitmq:5672` |
| `RABBITMQ_FINANCE_QUEUE` | Queue name for finance-agent |
| `RABBITMQ_MODEL_QUEUE` | Queue name for model-agent |
| `RABBITMQ_EDUCATION_QUEUE` | Queue name for education-agent |
| `RABBITMQ_HR_QUEUE` | Queue name for hr-agent |
| `RABBITMQ_HEALTHCARE_QUEUE` | Queue name for healthcare-agent |
| `RABBITMQ_MARKETING_QUEUE` | Queue name for marketing-agent |
| `RABBITMQ_REALESTATE_QUEUE` | Queue name for realestate-agent |
| `RABBITMQ_SOFTWARE_QUEUE` | Queue name for software-agent |
| `POSTGRES_URL` | PostgreSQL connection string |
| `USE_VECTOR_DB` | `true` to enable pgvector knowledge base |

### AWS / Storage

| Variable | Description |
|----------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | AWS credentials |
| `AWS_REGION` | e.g. `eu-north-1` |
| `S3_BUCKET_NAME` | Bucket for file uploads |

### Third-party Tools (Real Estate)

| Variable | Description |
|----------|-------------|
| `AIRTABLE_API_KEY` | Airtable personal access token |
| `AIRTABLE_BASE_ID` | Airtable base ID |
| `AIRTABLE_PROPERTY_DATA_TABLE_ID` | Property data table |
| `AIRTBALE_CLIENT_REFERRALS_TABLE_ID` | Client referrals table |

### Software Engineering Agent

| Variable | Description |
|----------|-------------|
| `GITHUB_TOKEN` | GitHub personal access token |
| `GITLAB_TOKEN` | GitLab personal access token |
| `GITLAB_URL` | Self-hosted GitLab URL |
| `JIRA_URL` | Jira instance URL |
| `JIRA_API_TOKEN` | Jira API token |
| `JIRA_PROJECT_KEY` | Default Jira project key |
| `CONFLUENCE_URL` | Confluence instance URL |
| `CONFLUENCE_API_TOKEN` | Confluence API token |
| `CONFLUENCE_SPACE_KEY` | Default Confluence space key |
| `SONARQUBE_URL` | SonarQube URL |
| `SONARQUBE_TOKEN` | SonarQube token |
| `VERACODE_API_ID` | Veracode API ID |
| `VERACODE_API_KEY` | Veracode API key |
| `CHECKMARX_URL` | Checkmarx URL |
| `CHECKMARX_TOKEN` | Checkmarx token |
| `SLACK_WEBHOOK_URL` | Slack incoming webhook |
