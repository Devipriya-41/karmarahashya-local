"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LaunchCountdown } from "@/components/launch-countdown";
import { RAGChat } from "@/components/rag-chat";
import { DocumentManager } from "@/components/document-manager";
import { VectorSearchTester } from "@/components/vector-search-tester";
import { ArchitectureGuide } from "@/components/architecture-guide";
import { SecondaryNavigation } from "@/components/secondary-navigation";
import {
  NitiShastraCard,
  SacredWindowCard,
} from "@/components/sacred-window-card";
import { VedangaJyotishaSection } from "@/components/vedanga-jyotisha-section";
import { GuruIntroductionSection } from "@/components/guru-introduction-section";
import { JyotishaKnowledgeSection } from "@/components/jyotisha-knowledge-section";
import {
  Rocket,
  MessageSquare,
  Database,
  Search,
  BookOpen,
  Sparkles,
  Zap,
} from "lucide-react";

export default function Home() {
  return (
    <>
      <section className="flex h-[166px] w-full flex-col items-center justify-center bg-[#24201E] px-4 text-center sm:h-[260px] lg:h-[339px]">
        <h1
          className="text-2xl font-medium leading-tight tracking-[0.03em] text-[#F5F0E8] sm:text-4xl lg:text-5xl"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          <span className="block">KARMARAHASYA —</span>
          <span className="mt-2 block">VEDāṅGA JYOTIṣA ŚāSTRA</span>
        </h1>
        <div aria-hidden="true" className="mt-5 h-px w-16 bg-[#C83B25]" />
      </section>

      <SecondaryNavigation />

      <span id="sacred-window" aria-hidden="true" className="block scroll-mt-24" />
      <span id="vedanga-jyotisha" aria-hidden="true" className="block scroll-mt-24" />
      <span id="tools" aria-hidden="true" className="block scroll-mt-24" />
      <span id="rashi-phala" aria-hidden="true" className="block scroll-mt-24" />

      <div className="bg-[#FFFEFA] py-5">
        <div className="mx-auto w-full space-y-5 px-4 sm:px-6">
          <SacredWindowCard />
          <NitiShastraCard />
          <VedangaJyotishaSection />
          <GuruIntroductionSection />
          <JyotishaKnowledgeSection />
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Navigation Tabs between Launchpad and RAG Platform */}
      <Tabs defaultValue="launch" className="space-y-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-border/40">
          <TabsList className="grid grid-cols-2 sm:grid-cols-5 w-full sm:w-auto h-auto p-1 bg-muted/60 rounded-xl border border-border/60">
            <TabsTrigger
              value="launch"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Rocket className="size-4 text-[#C22565]" />
              <span>Launch Countdown</span>
            </TabsTrigger>

            <TabsTrigger
              value="chat"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <MessageSquare className="size-4 text-indigo-500" />
              <span>RAG Chat</span>
            </TabsTrigger>

            <TabsTrigger
              value="documents"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Database className="size-4 text-purple-500" />
              <span>Knowledge Base</span>
            </TabsTrigger>

            <TabsTrigger
              value="search"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Search className="size-4 text-pink-500" />
              <span>Vector Search</span>
            </TabsTrigger>

            <TabsTrigger
              value="guide"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <BookOpen className="size-4 text-emerald-500" />
              <span>Architecture</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
            <span className="flex size-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Real-time Active</span>
          </div>
        </div>

        {/* Tab 1: Primary Launch Countdown & Application Launchpad */}
        <TabsContent value="launch" className="space-y-6 focus-visible:outline-none">
          <LaunchCountdown />
        </TabsContent>

        {/* Tab 2: RAG Assistant */}
        <TabsContent value="chat" className="space-y-4 focus-visible:outline-none">
          <RAGChat />
        </TabsContent>

        {/* Tab 3: Document Management */}
        <TabsContent value="documents" className="space-y-4 focus-visible:outline-none">
          <DocumentManager />
        </TabsContent>

        {/* Tab 4: Search Tester */}
        <TabsContent value="search" className="space-y-4 focus-visible:outline-none">
          <VectorSearchTester />
        </TabsContent>

        {/* Tab 5: Architecture Guide */}
        <TabsContent value="guide" className="space-y-4 focus-visible:outline-none">
          <ArchitectureGuide />
        </TabsContent>
      </Tabs>
    </div>

      <span id="contact" aria-hidden="true" className="block scroll-mt-24" />
    </>
  );
}
