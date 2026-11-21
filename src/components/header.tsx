"use client";

import * as React from "react";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "./brand-logo";
import {
  Database,
  Cpu,
  RefreshCw,
  Rocket,
} from "lucide-react";

interface HealthStatus {
  database: {
    connected: boolean;
    hasVectorExtension: boolean;
    usingInMemoryFallback: boolean;
  };
  ai: {
    hasOpenAIApiKey: boolean;
    mode: string;
    chatModel: string;
  };
}

export function Header() {
  const [health, setHealth] = React.useState<HealthStatus | null>(null);
  const [loading, setLoading] = React.useState(false);

  const fetchHealth = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      }
    } catch (err) {
      console.warn("Failed to fetch health status:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand with Official Logo */}
        <div className="flex items-center gap-3">
          <BrandLogo variant="emblem" width={38} height={38} className="sm:hidden" />
          <BrandLogo variant="horizontal" width={190} height={44} className="hidden sm:inline-flex" />

          <Badge variant="outline" className="hidden lg:inline-flex text-[10px] h-5 border-[#C22565]/30 text-[#C22565] dark:text-rose-400">
            Launch Edition
          </Badge>
        </div>

        {/* Status Indicators & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Database & pgvector status pill */}
          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs">
            <Database className="size-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Postgres:</span>
            {health?.database.connected ? (
              <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {health.database.hasVectorExtension ? "pgvector Active" : "Connected"}
              </span>
            ) : (
              <span className="flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400" title="PostgreSQL not connected. Local in-memory fallback active.">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Local Fallback
              </span>
            )}
          </div>

          {/* AI Mode pill */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs">
            <Cpu className="size-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">AI:</span>
            {health?.ai.hasOpenAIApiKey ? (
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                {health.ai.chatModel}
              </span>
            ) : (
              <span className="font-medium text-blue-600 dark:text-blue-400">
                Local Mock Engine
              </span>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={fetchHealth}
            title="Refresh status"
            disabled={loading}
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin text-muted-foreground" : ""}`} />
            <span className="sr-only">Refresh Status</span>
          </Button>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
