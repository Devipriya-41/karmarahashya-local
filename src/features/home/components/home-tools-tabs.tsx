"use client";

import {
  BookOpen,
  Database,
  MessageSquare,
  Rocket,
  Search,
} from "lucide-react";
import { ArchitectureGuide } from "@/features/home/components/architecture-guide";
import { DocumentManager } from "@/features/home/components/document-manager";
import { LaunchCountdown } from "@/features/home/components/launch-countdown";
import { RAGChat } from "@/features/home/components/rag-chat";
import { VectorSearchTester } from "@/features/home/components/vector-search-tester";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui/tabs";

export function HomeToolsTabs() {
  return (
    <div className="container mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <Tabs defaultValue="launch" className="space-y-8">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-border/40 pb-4 sm:flex-row">
          <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl border border-border/60 bg-muted/60 p-1 sm:w-auto sm:grid-cols-5">
            <TabsTrigger
              value="launch"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <Rocket className="size-4 text-[#C22565]" />
              <span>Launch Countdown</span>
            </TabsTrigger>

            <TabsTrigger
              value="chat"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <MessageSquare className="size-4 text-indigo-500" />
              <span>RAG Chat</span>
            </TabsTrigger>

            <TabsTrigger
              value="documents"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <Database className="size-4 text-purple-500" />
              <span>Knowledge Base</span>
            </TabsTrigger>

            <TabsTrigger
              value="search"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <Search className="size-4 text-pink-500" />
              <span>Vector Search</span>
            </TabsTrigger>

            <TabsTrigger
              value="guide"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <BookOpen className="size-4 text-emerald-500" />
              <span>Architecture</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span className="flex size-2 animate-ping rounded-full bg-emerald-500" />
            <span>Real-time Active</span>
          </div>
        </div>

        <TabsContent value="launch" className="space-y-6 focus-visible:outline-none">
          <LaunchCountdown />
        </TabsContent>
        <TabsContent value="chat" className="space-y-4 focus-visible:outline-none">
          <RAGChat />
        </TabsContent>
        <TabsContent value="documents" className="space-y-4 focus-visible:outline-none">
          <DocumentManager />
        </TabsContent>
        <TabsContent value="search" className="space-y-4 focus-visible:outline-none">
          <VectorSearchTester />
        </TabsContent>
        <TabsContent value="guide" className="space-y-4 focus-visible:outline-none">
          <ArchitectureGuide />
        </TabsContent>
      </Tabs>
    </div>
  );
}
