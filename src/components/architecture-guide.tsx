import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Layers,
  Database,
  Cpu,
  Terminal,
  CheckCircle2,
  Code2,
  FileCode,
} from "lucide-react";

export function ArchitectureGuide() {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-2 text-indigo-500 font-semibold text-sm">
              <Layers className="size-4" />
              Frontend Layer
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground space-y-2">
            <p className="text-foreground font-medium">Next.js 16 (App Router) + Shadcn UI</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>React 19 Server & Client Components</li>
              <li>Tailwind CSS v4 with OKLCH theming</li>
              <li>Base UI primitives & Lucide icons</li>
              <li>Full light/dark mode support</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-2 text-purple-500 font-semibold text-sm">
              <Database className="size-4" />
              Database & ORM
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground space-y-2">
            <p className="text-foreground font-medium">Drizzle ORM + PostgreSQL + pgvector</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>1536-dimensional vector column</li>
              <li>HNSW cosine similarity indexing</li>
              <li>Type-safe schemas & migrations</li>
              <li>Docker Compose with pgvector:pg16</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-2 text-pink-500 font-semibold text-sm">
              <Cpu className="size-4" />
              RAG Pipeline
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground space-y-2">
            <p className="text-foreground font-medium">Retrieval-Augmented Generation</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Recursive character text chunker</li>
              <li>OpenAI embeddings + local mock fallback</li>
              <li>pgvector cosine distance retrieval</li>
              <li>Source-grounded prompt synthesis</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Quick Start Guide */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="px-5 py-4 border-b border-border/40">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Terminal className="size-4 text-indigo-500" />
            Quick Setup & Commands
          </CardTitle>
          <CardDescription className="text-xs">
            How to run PostgreSQL with pgvector, manage Drizzle migrations, and start developing
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div>
            <h4 className="font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              1. Start PostgreSQL with pgvector (Docker Compose)
            </h4>
            <div className="bg-muted p-2.5 rounded-lg font-mono text-[11px] text-foreground">
              docker compose up -d
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              2. Synchronize Database Schema with Drizzle
            </h4>
            <div className="bg-muted p-2.5 rounded-lg font-mono text-[11px] text-foreground space-y-1">
              <div>pnpm db:push       <span className="text-muted-foreground"># Push schema directly to PostgreSQL</span></div>
              <div>pnpm db:generate   <span className="text-muted-foreground"># Generate SQL migration files</span></div>
              <div>pnpm db:studio     <span className="text-muted-foreground"># Launch Drizzle visual DB studio</span></div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              3. Seed Sample Knowledge Base
            </h4>
            <div className="bg-muted p-2.5 rounded-lg font-mono text-[11px] text-foreground">
              pnpm db:seed
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              4. Configure API Keys (Optional for local testing)
            </h4>
            <p className="text-muted-foreground mb-1.5">
              In <code className="bg-muted px-1.5 py-0.5 rounded text-[11px]">.env.local</code>:
            </p>
            <div className="bg-muted p-2.5 rounded-lg font-mono text-[11px] text-foreground space-y-0.5">
              <div>DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rag_db"</div>
              <div>OPENAI_API_KEY="sk-..." <span className="text-muted-foreground"># Optional - mock embeddings run if empty</span></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
