"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LaunchCountdown } from "@/components/launch-countdown";
import { SeekerConsultation } from "@/components/astrology/seeker-consultation";
import { CorpusExplorer } from "@/components/astrology/corpus-explorer";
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
  Compass,
  Scroll,
  MessageSquare,
  Database,
  Search,
  BookOpen,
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
          <TabsList className="grid grid-cols-2 sm:grid-cols-6 w-full sm:w-auto h-auto p-1 bg-muted/60 rounded-xl border border-border/60">
            {/* Primary Vedic Astrology Consultation Tab */}
            <TabsTrigger
              value="consultation"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Compass className="size-4 text-amber-500" />
              <span>Vedic Consultation</span>
            </TabsTrigger>

            {/* Canonical Astrology Corpus Tab */}
            <TabsTrigger
              value="corpus"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Scroll className="size-4 text-purple-500" />
              <span>9 Authorities & Laws</span>
            </TabsTrigger>

            <TabsTrigger
              value="launch"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <Rocket className="size-4 text-[#C22565]" />
              <span>Launchpad</span>
            </TabsTrigger>

            <TabsTrigger
              value="chat"
              className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm cursor-pointer"
            >
              <MessageSquare className="size-4 text-indigo-500" />
              <span>RAG Chat</span>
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
            <span>Canonical RAG Active</span>
          </div>
        </div>

        {/* Tab 1: Vedic Astrology Consultation */}
        <TabsContent value="consultation" className="space-y-6 focus-visible:outline-none">
          <SeekerConsultation />
        </TabsContent>

        {/* Tab 2: 9 Locked Authorities & Universal Laws */}
        <TabsContent value="corpus" className="space-y-6 focus-visible:outline-none">
          <CorpusExplorer />
        </TabsContent>

        {/* Tab 3: Launch Countdown & Platform */}
        <TabsContent value="launch" className="space-y-6 focus-visible:outline-none">
          <LaunchCountdown />
        </TabsContent>

        {/* Tab 4: RAG Assistant */}
        <TabsContent value="chat" className="space-y-4 focus-visible:outline-none">
          <RAGChat />
        </TabsContent>

        {/* Tab 5: Search Tester */}
        <TabsContent value="search" className="space-y-4 focus-visible:outline-none">
          <VectorSearchTester />
        </TabsContent>

        {/* Tab 6: Architecture Guide */}
        <TabsContent value="guide" className="space-y-4 focus-visible:outline-none">
          <ArchitectureGuide />
        </TabsContent>
      </Tabs>
    </div>

      <span id="contact" aria-hidden="true" className="block scroll-mt-24" />
    </>
  );
}
