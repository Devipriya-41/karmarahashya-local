"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, SlidersHorizontal, FileText, Database, ArrowRight } from "lucide-react";

interface SearchResultChunk {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export function VectorSearchTester() {
  const [query, setQuery] = React.useState("Server Components in Next.js");
  const [topK, setTopK] = React.useState(5);
  const [threshold, setThreshold] = React.useState(0.2);
  const [results, setResults] = React.useState<SearchResultChunk[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          topK,
          threshold,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch (err) {
      console.error("Vector search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-sm border-border/60">
      <CardHeader className="px-5 py-4 border-b border-border/40">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Search className="size-4 text-indigo-500" />
          pgvector Semantic Search Tester
        </CardTitle>
        <CardDescription className="text-xs">
          Inspect raw cosine distance and nearest neighbor chunks retrieved from PostgreSQL
        </CardDescription>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter a semantic query to search vectors..."
                className="pl-9 text-xs h-10"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !query.trim()}
              className="bg-primary text-primary-foreground text-xs h-10 px-4 font-medium"
            >
              {loading ? "Searching..." : "Vector Search"}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-muted/30 border border-border/50 text-xs">
            <div>
              <div className="flex justify-between mb-1.5 font-medium">
                <span>Top-K Nearest Neighbors:</span>
                <span className="font-semibold text-primary">{topK}</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5 font-medium">
                <span>Similarity Cutoff Threshold:</span>
                <span className="font-semibold text-primary">{(threshold * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="0.8"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        </form>

        {/* Results */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {hasSearched ? `Found ${results.length} matching vector chunks` : "Run a query to inspect chunks"}
            </span>
            {results.length > 0 && (
              <Badge variant="outline" className="text-[10px]">
                Cosine Similarity: {((results[0]?.score || 0) * 100).toFixed(1)}% Max
              </Badge>
            )}
          </div>

          {results.length === 0 && hasSearched && !loading && (
            <div className="p-8 text-center border border-dashed border-border rounded-xl">
              <p className="text-xs text-muted-foreground">
                No chunks met the similarity threshold of {(threshold * 100).toFixed(0)}%.
                Try lowering the threshold or asking a related query.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {results.map((res, i) => (
              <div
                key={res.chunkId || i}
                className="p-4 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/30 transition-all space-y-2"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-[10px]">
                      {i + 1}
                    </span>
                    <span className="font-semibold text-xs text-foreground">
                      {res.documentTitle}
                    </span>
                    <Badge variant="secondary" className="text-[10px] h-4">
                      Chunk #{res.chunkIndex}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden hidden sm:block">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(0, res.score * 100))}%` }}
                      />
                    </div>
                    <Badge
                      className={`text-[10px] h-5 ${
                        res.score >= 0.5
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30"
                      }`}
                    >
                      {(res.score * 100).toFixed(1)}% Match
                    </Badge>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed font-mono bg-background/60 p-2.5 rounded-lg border border-border/40">
                  {res.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
