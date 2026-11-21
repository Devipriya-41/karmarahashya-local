# KarmaRahasya - Production RAG Boilerplate

A modern, production-grade boilerplate for building **Retrieval-Augmented Generation (RAG)** applications. Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Shadcn UI**, **Drizzle ORM**, and **PostgreSQL with pgvector**.

---

## 🌟 Tech Stack

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router & React 19 Server/Client Components)
- **Styling & Components**: [Tailwind CSS v4](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/) (Base UI primitives, Lucide icons, Dark/Light mode)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/) with Drizzle Kit
- **Vector Database**: [PostgreSQL](https://www.postgresql.org/) with [pgvector](https://github.com/pgvector/pgvector) extension (1536-dimensional HNSW cosine index)
- **RAG Engine**:
  - Recursive semantic character text splitter (configurable chunk size & overlap)
  - 1536-dim vector embeddings (OpenAI `text-embedding-3-small` with automatic local fallback)
  - Cosine distance similarity search (`1 - cosineDistance`)
  - Grounded prompt synthesizer with source citations

---

## 📂 Project Structure

```
karmarahasya/
├── drizzle/                    # Generated SQL migration files
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/           # RAG conversational endpoint
│   │   │   ├── documents/      # Ingestion & document library API
│   │   │   │   └── [id]/       # Document deletion endpoint
│   │   │   ├── health/         # System & database health probe
│   │   │   ├── search/         # Pure semantic vector search tester API
│   │   │   └── seed/           # Sample knowledge base seeding endpoint
│   │   ├── globals.css         # Tailwind CSS v4 & Shadcn base-nova variables
│   │   ├── layout.tsx          # Root layout with ThemeProvider & Header
│   │   └── page.tsx            # Main tabbed dashboard & interactive playground
│   ├── components/
│   │   ├── ui/                 # Shadcn UI primitives (button, card, dialog, etc.)
│   │   ├── architecture-guide.tsx # System architecture & command cheat sheet
│   │   ├── document-manager.tsx   # Document ingestion form & library
│   │   ├── header.tsx          # Glassmorphism navbar with live DB status
│   │   ├── rag-chat.tsx        # Interactive RAG chat with source citations
│   │   ├── theme-provider.tsx  # Next-themes dark/light provider
│   │   ├── theme-toggle.tsx    # Sun/Moon theme switcher
│   │   └── vector-search-tester.tsx # Standalone vector distance tester
│   ├── db/
│   │   ├── index.ts            # PostgreSQL connection pool & Drizzle client
│   │   ├── schema.ts           # Drizzle schema (pgTable, vector(1536), HNSW index)
│   │   └── seed.ts             # Seeding script with rich sample tech docs
│   └── lib/
│       ├── rag/
│       │   ├── embeddings.ts   # OpenAI & local fallback unit-vector generator
│       │   ├── generator.ts    # Grounded prompt builder & synthesis engine
│       │   ├── index.ts        # Unified high-level RAG service
│       │   ├── retriever.ts    # Drizzle pgvector similarity query
│       │   ├── splitter.ts     # Recursive character text chunker
│       │   └── types.ts        # TypeScript interfaces for chunks, docs, queries
│       └── utils.ts            # Class name helper (cn)
├── docker-compose.yml          # Ready-to-run PostgreSQL 16 + pgvector container
├── drizzle.config.ts           # Drizzle Kit configuration
├── .env.example                # Template environment variables
└── package.json
```

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone <repository-url>
cd karmarahasya
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Key environment variables:

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/rag_db` |
| `OPENAI_API_KEY` | OpenAI API key *(Optional)* | Empty (Uses smart local mock engine) |
| `OPENAI_CHAT_MODEL` | Chat completion model | `gpt-4o-mini` |
| `OPENAI_EMBEDDING_MODEL` | Vector embedding model | `text-embedding-3-small` |
| `RAG_TOP_K` | Default top-K nearest chunks | `4` |
| `RAG_SIMILARITY_THRESHOLD` | Minimum cosine match score | `0.35` |

> 💡 **Zero-Setup Testing**: If you run without PostgreSQL or an OpenAI key, the boilerplate automatically runs in **Local Development Mode** with an in-memory vector store and deterministic semantic embeddings. You can immediately preview all UI features and test RAG interactions!

---

### 3. Database Setup (PostgreSQL + pgvector)

#### Option A: Local Docker (Recommended)

Start PostgreSQL with `pgvector` in the background:

```bash
docker compose up -d
```

#### Option B: Hosted PostgreSQL (Neon, Supabase, Railway)

Set `DATABASE_URL` in `.env.local` to your hosted PostgreSQL connection string. Ensure the `vector` extension is enabled (`CREATE EXTENSION IF NOT EXISTS vector;`).

#### Push Database Schema & Indexes

```bash
# Push schema & HNSW vector index directly to PostgreSQL:
pnpm db:push

# Or generate and run migrations:
pnpm db:generate
pnpm db:migrate
```

#### Seed Sample Knowledge Base

```bash
pnpm db:seed
```

Or click **"Seed Samples"** directly from the UI!

---

### 4. Start Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Drizzle ORM Scripts

| Command | Action |
|---|---|
| `pnpm db:generate` | Generate SQL migration files in `./drizzle` |
| `pnpm db:migrate` | Run pending migrations against PostgreSQL |
| `pnpm db:push` | Synchronize TypeScript schema directly to the database |
| `pnpm db:studio` | Launch Drizzle visual database management UI |
| `pnpm db:seed` | Ingest sample documents into the vector database |

---

## 🧠 How the RAG Pipeline Works

```
1. Document Ingestion
   [Raw Text / Markdown]
           │
           ▼ (recursiveTextSplit)
   [Overlapping Chunks: 500 chars / 80 overlap]
           │
           ▼ (getEmbeddings)
   [1536-dimensional Dense Vector Float Arrays]
           │
           ▼ (db.insert)
   [PostgreSQL 'document_chunks' with HNSW Cosine Index]

2. Retrieval & Synthesis
   [User Query: "What are React Server Components?"]
           │
           ▼ (getEmbedding)
   [Query Vector: 1536 dimensions]
           │
           ▼ (1 - cosineDistance in pgvector)
   [Top-K Nearest Neighbor Chunks (Filtered by Threshold)]
           │
           ▼ (formatContextPrompt)
   [Grounding Prompt with [Source 1], [Source 2] citations]
           │
           ▼ (OpenAI / Local Synthesizer)
   [Grounded Answer with Verified Source Citations]
```

---

## 📡 API Reference

### `POST /api/chat`
Ask questions grounded in the ingested knowledge base.
- **Request Body**:
  ```json
  {
    "message": "Explain Server Components in Next.js",
    "topK": 4,
    "threshold": 0.3
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "answer": "React Server Components execute exclusively on the server...",
    "sources": [
      {
        "documentTitle": "Next.js App Router Architecture",
        "chunkIndex": 0,
        "content": "...",
        "score": 0.82
      }
    ],
    "model": "gpt-4o-mini",
    "isMock": false
  }
  ```

### `POST /api/documents`
Ingest and vectorize a new document.
- **Request Body**:
  ```json
  {
    "title": "My Technical Document",
    "content": "Detailed text content...",
    "options": { "chunkSize": 600, "chunkOverlap": 100 }
  }
  ```

### `GET /api/documents`
List all indexed documents with chunk counts.

### `DELETE /api/documents/:id`
Delete a document and cascade-delete its chunks.

### `POST /api/search`
Perform raw semantic vector search without LLM generation.

### `GET /api/health`
Check PostgreSQL connectivity, pgvector extension, and AI configuration status.

---

## 📄 License

MIT. Built for high-performance AI applications.
