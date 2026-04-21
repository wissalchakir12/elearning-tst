# Frontend — Developer Documentation

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Repository Structure](#2-repository-structure)
3. [Getting Started (Local Dev)](#3-getting-started-local-dev)
4. [Architecture](#4-architecture)
5. [Routing & Pages](#5-routing--pages)
6. [GraphQL Integration](#6-graphql-integration)
7. [Key Components](#7-key-components)
8. [Styling System](#8-styling-system)
9. [Environment Variables](#9-environment-variables)
10. [Building for Production](#10-building-for-production)
11. [Adding a New Page](#11-adding-a-new-page)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router, Turbopack in dev) |
| Language | TypeScript |
| Styling | Tailwind CSS 3 |
| UI Components | Radix UI, Headless UI, shadcn/ui pattern |
| Icons | Heroicons |
| Markdown rendering | `react-markdown` + `remark-gfm` |
| GraphQL | Plain `fetch` (no Apollo Client) |
| Contact form | `nodemailer` via API route |
| Rate limiting | `express-rate-limit` |
| Sanitisation | `isomorphic-dompurify` |

---

## 2. Repository Structure

```
Frontend/
└── AgentStore/                   # Next.js application root
    ├── next.config.js            # Next.js configuration
    ├── tailwind.config.ts        # Tailwind theme + plugins
    ├── tsconfig.json
    ├── components.json           # shadcn/ui component config
    ├── .env.local                # local environment overrides (never commit)
    │
    ├── public/
    │   ├── agentstore.json       # Static fallback agent catalogue
    │   └── …                    # images, OG assets, favicons
    │
    └── src/
        ├── middleware.ts         # Edge middleware (CSP headers, auth guards)
        │
        ├── app/                  # App Router — all routes defined here
        │   ├── layout.tsx        # Root layout: Navbar, Footer, metadata, JSON-LD
        │   ├── page.tsx          # Homepage (ISR, revalidate 3600)
        │   ├── ClientBody.tsx    # Client wrapper for children
        │   ├── globals.css
        │   ├── api/
        │   │   └── contact/route.ts      # Contact form email sender
        │   ├── contact/page.tsx
        │   ├── use-cases/page.tsx
        │   ├── guardrails/page.tsx
        │   └── agents/
        │       ├── page.tsx                          # Agent listing
        │       ├── [slug]/
        │       │   ├── page.tsx                      # Agent detail
        │       │   ├── not-found.tsx
        │       │   └── simulate/
        │       │       ├── page.tsx                  # Simulate shell (SSR)
        │       │       └── SimulateClient.tsx         # Chat UI (client component)
        │       └── category/
        │           └── [category]/
        │               ├── page.tsx                  # Agents by category
        │               └── not-found.tsx
        │
        ├── components/
        │   ├── common/           # Shared primitives (buttons, cards, badges)
        │   ├── content/          # Rich content blocks
        │   ├── layout/           # Navbar, Footer, Sidebar, Breadcrumb
        │   ├── sections/         # Full-page sections (Hero, AgentGrid, FAQ, Pricing)
        │   ├── ui/               # Low-level shadcn-style UI atoms
        │   └── ui-blocks/        # Composite marketing blocks
        │
        ├── data/
        │   ├── agents.ts         # Static agent definitions (fallback / SSG)
        │   ├── agent-store.ts    # Agent store data helpers
        │   ├── agentstore.json   # Static catalogue snapshot
        │   ├── homepage.tsx      # Homepage section content
        │   └── …                # faq.ts, marketing.ts, templates, etc.
        │
        ├── lib/
        │   ├── agentStoreApi.ts  # All GraphQL calls to the Gateway
        │   ├── types.ts          # Shared TypeScript types
        │   ├── utils.ts          # Classname helpers, formatters
        │   ├── fonts.ts          # Google Fonts configuration
        │   └── rate-limit.ts     # Rate limiter for API routes
        │
        └── styles/               # Additional global / scoped styles
```

---

## 3. Getting Started (Local Dev)

### Prerequisites

- Node.js 20+
- npm 10+
- The Backend stack running locally (or a tunnel to production Gateway)

### Step 1 — Install dependencies

```bash
cd Frontend/AgentStore
npm install
```

### Step 2 — Configure environment

Create `.env.local` with:

```env
# URL the browser uses to reach the GraphQL API
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql

# URL the Next.js server uses for server-side fetches (inside Docker: use service name)
INTERNAL_GRAPHQL_URL=http://localhost:4000/graphql

# Base URL for REST calls (file uploads)
NEXT_PUBLIC_API_URL=http://localhost:4000
```

If running inside Docker alongside the backend, replace `localhost:4000` with `gateway:4000` for `INTERNAL_GRAPHQL_URL`.

### Step 3 — Start the dev server

```bash
npm run dev
# Opens on http://localhost:3000
```

Turbopack is used by default (`next dev --turbopack`) for fast hot module replacement.

### Step 4 — Verify

Open http://localhost:3000 — the homepage should load with agent categories from the Gateway. If the Gateway is not reachable, a static fallback from `public/agentstore.json` is used.

---

## 4. Architecture

### Rendering strategy

| Page | Strategy | Details |
|------|----------|---------|
| Homepage | **ISR** — `revalidate: 3600` | Re-fetches agent data every hour |
| Agent listing `/agents` | **ISR** | Dynamic from GraphQL |
| Agent detail `/agents/[slug]` | **SSR / ISR** | Slug-based lookup |
| Category `/agents/category/[category]` | **ISR** | Filtered from GraphQL |
| Simulate `/agents/[slug]/simulate` | **SSR shell + CSR** | Server renders the frame; `SimulateClient` handles chat in the browser |
| Contact, Use Cases, Guardrails | **Static** | No data dependencies |

### GraphQL client approach

There is **no Apollo Client** in this project. All GraphQL calls use plain `fetch` POST requests defined in `src/lib/agentStoreApi.ts`. This keeps the bundle small and avoids client-side cache complexity for mostly server-rendered data.

```
Server-side (SSR/ISR):
  Next.js server → INTERNAL_GRAPHQL_URL (Docker service-to-service)

Client-side (chat, mutations):
  Browser → NEXT_PUBLIC_GRAPHQL_URL (public URL)
```

### Content Security Policy

The `middleware.ts` file sets CSP headers on every response. If you add a new external domain (font, CDN, image host), you must add it to the relevant CSP directive in middleware.

---

## 5. Routing & Pages

### URL structure

| URL | Component | Purpose |
|-----|-----------|---------|
| `/` | `app/page.tsx` | Homepage with hero, features, agent highlights |
| `/agents` | `app/agents/page.tsx` | Full agent catalogue with category filters |
| `/agents/[slug]` | `app/agents/[slug]/page.tsx` | Individual agent detail and capabilities |
| `/agents/[slug]/simulate` | `SimulateClient.tsx` | Interactive chat with the agent |
| `/agents/category/[category]` | `app/agents/category/[category]/page.tsx` | Agents filtered by category |
| `/contact` | `app/contact/page.tsx` | Contact form |
| `/use-cases` | `app/use-cases/page.tsx` | Platform use cases |
| `/guardrails` | `app/guardrails/page.tsx` | Guardrails documentation |
| `/api/contact` | `app/api/contact/route.ts` | Email sending API route |

### Dynamic routes

The `[slug]` parameter is the agent's unique identifier (e.g. `accounting-entry-validator`). It is resolved by querying the Gateway with `getAgentBySlug`.

The `[category]` parameter is the category slug (e.g. `finance`, `hr`). It maps to category IDs in the agent catalogue.

---

## 6. GraphQL Integration

All GraphQL functions live in `src/lib/agentStoreApi.ts`.

### Key functions

```typescript
// Fetch the full catalogue (categories → modules → agents)
getAgentsData(): Promise<AgentStoreData>

// Chat with a specific agent
chatWithAgent(params: {
  agentId: string,
  moduleId: string,
  message: string,
  context: string[],
  apiKeys: { openai?: string, mistral?: string, anthropic?: string },
  filePaths?: string[],
  modelConfig?: { model: string, provider: string }
}): Promise<ChatResponse>

// Upload a file (REST, not GraphQL)
uploadFile(file: File): Promise<{ filePath: string }>
```

### Adding a new GraphQL query

1. Open `src/lib/agentStoreApi.ts`.
2. Add a new function:

```typescript
export async function myNewQuery(param: string) {
  const query = `
    query MyQuery($param: String!) {
      myField(param: $param) {
        id
        name
      }
    }
  `;
  const data = await graphqlFetch(query, { param });
  return data.myField;
}
```

3. Use it in a Server Component:

```typescript
const result = await myNewQuery("value");
```

### GraphQL schema reference

The full schema is auto-generated at `Backend/Gateway/src/schema.gql`. Open it to see all available queries, mutations, and types.

---

## 7. Key Components

### `SimulateClient.tsx`

The chat interface. It is a **Client Component** (`"use client"`) that:
- Manages conversation history in local state.
- Accepts user API keys via a settings panel.
- Calls `chatWithAgent` mutation on each message submission.
- Renders responses with `react-markdown` (supports tables, code blocks, lists).
- Handles file attachment (uploads to S3 via REST, then sends `filePath` to the agent).

### `Navbar`

Located at `src/components/layout/`. Reads agent categories from the catalogue for navigation dropdowns. It is a Server Component where possible.

### `AgentGrid` / `AgentCard`

Located in `src/components/sections/`. Renders the agent catalogue. Accepts a list of agent objects and renders filterable, searchable cards.

### `AgentSidebar`

Located in `src/components/layout/`. Navigation sidebar for the agent detail and simulate pages, listing modules and agents in the current category.

---

## 8. Styling System

The project uses **Tailwind CSS** with a custom theme defined in `tailwind.config.ts`.

### Design tokens

Custom colors and spacing are defined as CSS variables in `globals.css` and referenced in `tailwind.config.ts`. The palette includes:

- Brand primary / secondary
- Neutral grays
- Success / warning / error states

### Component conventions

- **Utility-first**: use Tailwind classes directly in JSX.
- **`cn()` helper**: combine conditional classes cleanly:
  ```typescript
  import { cn } from "@/lib/utils";
  <div className={cn("base-class", isActive && "active-class")} />
  ```
- **shadcn/ui pattern**: low-level UI components in `src/components/ui/` follow the shadcn/ui conventions (variants via `class-variance-authority`).

---

## 9. Environment Variables

| Variable | Where resolved | Description |
|----------|---------------|-------------|
| `NEXT_PUBLIC_GRAPHQL_URL` | Browser + Build | GraphQL endpoint accessible from the browser |
| `NEXT_PUBLIC_API_URL` | Browser | Base URL for REST calls (file upload) |
| `INTERNAL_GRAPHQL_URL` | Server only | GraphQL endpoint for SSR/ISR fetches (Docker service name) |
| `CONTACT_EMAIL_FROM` | Server | Sender address for contact form emails |
| `CONTACT_EMAIL_TO` | Server | Recipient address for contact form emails |
| `SMTP_HOST` / `SMTP_PORT` | Server | SMTP server for nodemailer |
| `SMTP_USER` / `SMTP_PASS` | Server | SMTP credentials |

`NEXT_PUBLIC_*` variables are embedded into the client bundle at build time. All others are server-only.

---

## 10. Building for Production

### Docker (recommended)

The `next.config.js` uses `output: 'standalone'`, which produces a self-contained build.

```bash
# Build the image
docker build -t agentstore-frontend .

# Or using the provided compose file from Backend/
docker compose -f docker-compose.frontend.yml up -d --build
```

### Manual build

```bash
npm run build    # produces .next/standalone/
npm run start    # starts on PORT (default 3000)
```

### Environment at runtime

Pass environment variables at container start — **not** at build time for server-only vars. `NEXT_PUBLIC_*` vars must be set at build time (they are baked into the bundle).

```bash
docker run -e NEXT_PUBLIC_GRAPHQL_URL=https://api.talentperformer.com/graphql \
           -e INTERNAL_GRAPHQL_URL=http://gateway:4000/graphql \
           -p 3000:3000 agentstore-frontend
```

---

## 11. Adding a New Page

### Static page (no data)

1. Create `src/app/my-page/page.tsx`:

```typescript
export default function MyPage() {
  return <main>Hello world</main>;
}
```

That's it — Next.js App Router auto-registers the route at `/my-page`.

### ISR page (fetches data, refreshed periodically)

```typescript
export const revalidate = 3600; // seconds

export default async function MyPage() {
  const data = await myDataFetch();
  return <main>{/* render data */}</main>;
}
```

### Adding to navigation

Add the route to the relevant nav data in `src/data/` and update the `Navbar` component links.

---

## 12. Troubleshooting

### 0 categories / agents shown

1. Check the browser network tab — is the GraphQL request to `agentStore` succeeding?
2. Check `NEXT_PUBLIC_GRAPHQL_URL` is set correctly and the Gateway is reachable.
3. Check Gateway health: `docker ps --filter name=gateway`.
4. Check Gateway logs for caching issues: `docker logs gateway --tail 30`.

### Chat not working (simulate page)

1. Open DevTools → Network → look at the `chatWithAgent` mutation.
2. If 4xx/5xx: check Gateway logs.
3. If the mutation returns `{ success: false, error: "..." }`: check the specific agent service logs.
4. Ensure the user has provided valid LLM API keys in the simulate settings panel.

### Styles not applying

1. Run `npm run build` — Tailwind purges unused classes at build time. A class added dynamically at runtime may be purged.
2. Ensure dynamic class names are fully written out (not assembled from string fragments) so Tailwind's scanner can detect them.

### TypeScript errors blocking build

`next.config.js` sets `typescript.ignoreBuildErrors: true` — TypeScript errors will not block the Docker build. Fix errors locally before pushing:

```bash
npx tsc --noEmit
```

### Image not displaying

`next.config.js` sets `images.unoptimized: true`. All `<Image>` components load images as-is without Next.js optimisation. If adding external image domains, no additional configuration is needed for this project.
