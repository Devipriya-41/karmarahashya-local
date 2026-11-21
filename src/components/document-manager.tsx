"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Plus,
  Trash2,
  Database,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface DocumentItem {
  id: string;
  title: string;
  content: string;
  chunkCount: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export function DocumentManager() {
  const [documents, setDocuments] = React.useState<DocumentItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [ingesting, setIngesting] = React.useState(false);
  const [seeding, setSeeding] = React.useState(false);
  const [message, setMessage] = React.useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form State
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [chunkSize, setChunkSize] = React.useState(500);
  const [chunkOverlap, setChunkOverlap] = React.useState(80);

  const fetchDocuments = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } catch (err) {
      console.warn("Failed to fetch documents:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIngesting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          options: {
            chunkSize,
            chunkOverlap,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to ingest document");
      }

      setMessage({
        type: "success",
        text: `Successfully ingested "${title}" into ${data.document.chunkCount} vector chunks!`,
      });
      setTitle("");
      setContent("");
      fetchDocuments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ingestion failed";
      setMessage({ type: "error", text: msg });
    } finally {
      setIngesting(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setMessage(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seeding failed");
      setMessage({
        type: "success",
        text: "Sample knowledge base seeded successfully with 3 rich technical guides!",
      });
      fetchDocuments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Seeding failed";
      setMessage({ type: "error", text: msg });
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async (id: string, docTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${docTitle}"?`)) return;

    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        setMessage({
          type: "success",
          text: `Document "${docTitle}" and its vector chunks deleted.`,
        });
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Document Ingestion Form */}
      <Card className="lg:col-span-5 shadow-sm border-border/60 flex flex-col">
        <CardHeader className="px-5 py-4 border-b border-border/40">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Plus className="size-4 text-indigo-500" />
              Ingest Document
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeed}
              disabled={seeding || ingesting}
              className="text-xs h-7 gap-1 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
            >
              <Sparkles className="size-3" />
              {seeding ? "Seeding..." : "Seed Samples"}
            </Button>
          </div>
          <CardDescription className="text-xs">
            Chunks text, computes 1536-dim embeddings, and indexes in PostgreSQL pgvector
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 flex-1">
          {message && (
            <div
              className={`mb-4 p-3 rounded-lg text-xs flex items-center gap-2 ${
                message.type === "success"
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-destructive/10 border border-destructive/20 text-destructive"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleIngest} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-foreground block mb-1">
                Document Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Next.js App Router Architecture"
                required
                className="text-xs h-9"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground block mb-1">
                Document Content
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste the documentation, notes, or article content here..."
                rows={9}
                required
                className="text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Chunk Size: <span className="font-semibold text-foreground">{chunkSize} chars</span>
                </label>
                <input
                  type="range"
                  min="200"
                  max="1200"
                  step="50"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Overlap: <span className="font-semibold text-foreground">{chunkOverlap} chars</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="20"
                  value={chunkOverlap}
                  onChange={(e) => setChunkOverlap(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={ingesting || !title.trim() || !content.trim()}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md text-xs h-9 font-medium"
            >
              {ingesting ? (
                <>
                  <RefreshCw className="size-3.5 mr-2 animate-spin" />
                  Chunking & Indexing Embeddings...
                </>
              ) : (
                <>
                  <Database className="size-3.5 mr-2" />
                  Ingest into Vector Store
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Ingested Documents List */}
      <Card className="lg:col-span-7 shadow-sm border-border/60 flex flex-col">
        <CardHeader className="px-5 py-4 border-b border-border/40 flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="size-4 text-indigo-500" />
              Knowledge Base Library
            </CardTitle>
            <CardDescription className="text-xs">
              {documents.length} {documents.length === 1 ? "document" : "documents"} indexed in vector store
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={fetchDocuments}
            disabled={loading}
            className="size-8"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </CardHeader>

        <CardContent className="p-5 flex-1 overflow-y-auto max-h-[640px]">
          {documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
                <Layers className="size-6" />
              </div>
              <h4 className="text-sm font-semibold text-foreground">No documents indexed yet</h4>
              <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
                Ingest your first document using the form on the left, or click below to seed pre-built technical guides.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSeed}
                disabled={seeding}
                className="text-xs gap-1.5"
              >
                <Sparkles className="size-3.5 text-indigo-500" />
                {seeding ? "Seeding Knowledge..." : "Seed Sample Documents"}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors flex items-start justify-between gap-4 group"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-sm text-foreground truncate">
                        {doc.title}
                      </h4>
                      <Badge variant="secondary" className="text-[10px] h-5">
                        {doc.chunkCount} {doc.chunkCount === 1 ? "chunk" : "chunks"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {doc.content}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground/80 pt-1">
                      <span>ID: {doc.id.slice(0, 8)}...</span>
                      <span>•</span>
                      <span>
                        Indexed: {new Date(doc.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(doc.id, doc.title)}
                    className="size-8 text-muted-foreground hover:text-destructive shrink-0 opacity-70 group-hover:opacity-100 transition-opacity"
                    title="Delete document"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
