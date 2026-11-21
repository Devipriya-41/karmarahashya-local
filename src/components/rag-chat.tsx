"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send,
  Bot,
  User,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText,
  SlidersHorizontal,
  Trash2,
  BookOpen,
} from "lucide-react";

interface SourceItem {
  documentId: string;
  documentTitle: string;
  chunkId: string;
  chunkIndex: number;
  content: string;
  score: number;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceItem[];
  model?: string;
  isMock?: boolean;
}

const PRESET_QUERIES = [
  "What is the difference between Server and Client Components?",
  "How does Drizzle ORM store embeddings and run cosine distance in pgvector?",
  "What is the ideal chunk size and overlap for RAG?",
  "Explain the Turbopack bundler in Next.js",
];

export function RAGChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "👋 Welcome to the **KarmaRahasya RAG Boilerplate**!\n\nI can answer questions grounded directly in your ingested documents using **PostgreSQL pgvector** similarity search.\n\nTry asking a question below or click one of the suggested prompts!",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [expandedSources, setExpandedSources] = React.useState<Record<string, boolean>>({});
  const [topK, setTopK] = React.useState(4);
  const [threshold, setThreshold] = React.useState(0.25);
  const [showConfig, setShowConfig] = React.useState(false);
  const scrollEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const toggleSources = (msgId: string) => {
    setExpandedSources((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || loading) return;

    const userMsgId = crypto.randomUUID();
    const newMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMsgId,
        role: "user",
        content: textToSend.trim(),
      },
    ];

    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend.trim(),
          topK,
          threshold,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer,
          sources: data.sources || [],
          model: data.model,
          isMock: data.isMock,
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to retrieve response";
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `⚠️ **Error communicating with RAG endpoint:** ${msg}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "cleared",
        role: "assistant",
        content: "Chat cleared. What would you like to explore next?",
      },
    ]);
  };

  return (
    <Card className="flex flex-col h-[750px] shadow-sm border-border/60">
      <CardHeader className="px-5 py-3.5 border-b border-border/40 flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Sparkles className="size-4 text-indigo-500" />
            RAG Chat Assistant
          </CardTitle>
          <CardDescription className="text-xs">
            Retrieves relevant chunks via pgvector cosine similarity & synthesizes answers
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setShowConfig(!showConfig)}
          >
            <SlidersHorizontal className="size-3.5" />
            Config
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground"
            onClick={clearChat}
            title="Clear Chat"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </CardHeader>

      {/* Config Drawer */}
      {showConfig && (
        <div className="bg-muted/30 border-b border-border/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs animate-in slide-in-from-top duration-200">
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <span>Top-K Chunks Retrieved:</span>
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
            <p className="text-[11px] text-muted-foreground mt-1">
              Maximum nearest neighbor document chunks retrieved from PostgreSQL.
            </p>
          </div>
          <div>
            <div className="flex justify-between mb-1.5 font-medium">
              <span>Similarity Threshold:</span>
              <span className="font-semibold text-primary">{(threshold * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="0.9"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Minimum cosine similarity score required for chunks to be admitted into context.
            </p>
          </div>
        </div>
      )}

      {/* Messages Scroll Area */}
      <ScrollArea className="flex-1 p-4 sm:p-6 overflow-y-auto">
        <div className="space-y-5 max-w-4xl mx-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3.5 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="size-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5">
                  <Bot className="size-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto shadow-sm"
                    : "bg-muted/60 border border-border/50 text-foreground"
                }`}
              >
                {/* Content */}
                <div className="whitespace-pre-wrap space-y-2">
                  {msg.content}
                </div>

                {/* Sources & Metadata for Assistant */}
                {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/40">
                    <button
                      onClick={() => toggleSources(msg.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <BookOpen className="size-3.5" />
                      <span>
                        {msg.sources.length} Context {msg.sources.length === 1 ? "Source" : "Sources"} Grounded
                      </span>
                      {expandedSources[msg.id] ? (
                        <ChevronUp className="size-3.5" />
                      ) : (
                        <ChevronDown className="size-3.5" />
                      )}
                    </button>

                    {expandedSources[msg.id] && (
                      <div className="mt-2.5 space-y-2">
                        {msg.sources.map((src, idx) => (
                          <div
                            key={src.chunkId || idx}
                            className="p-2.5 rounded-lg bg-background/80 border border-border/60 text-xs text-foreground/90 space-y-1 shadow-2xs"
                          >
                            <div className="flex items-center justify-between font-medium">
                              <span className="flex items-center gap-1 text-primary">
                                <FileText className="size-3" />
                                [Source {idx + 1}] {src.documentTitle}
                              </span>
                              <Badge variant="secondary" className="text-[10px] h-5">
                                Match: {(src.score * 100).toFixed(1)}%
                              </Badge>
                            </div>
                            <p className="text-muted-foreground text-[11px] leading-relaxed line-clamp-3">
                              {src.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {msg.model && (
                  <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>Model: {msg.model}</span>
                    {msg.isMock && <span>(Local Mode)</span>}
                  </div>
                )}
              </div>

              {msg.role === "user" && (
                <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <User className="size-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3.5 justify-start">
              <div className="size-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-sm animate-pulse">
                <Bot className="size-4" />
              </div>
              <div className="bg-muted/60 border border-border/50 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-full bg-indigo-500 animate-bounce" />
                <span className="size-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
                <span className="size-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs ml-1 font-medium">Retrieving vectors & synthesizing...</span>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </ScrollArea>

      {/* Preset Chips */}
      <div className="px-4 py-2 border-t border-border/30 bg-muted/20 flex gap-1.5 overflow-x-auto no-scrollbar">
        {PRESET_QUERIES.map((preset) => (
          <button
            key={preset}
            onClick={() => handleSend(preset)}
            disabled={loading}
            className="shrink-0 text-[11px] px-2.5 py-1 rounded-full border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="p-3 sm:p-4 border-t border-border/40 bg-background/50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 items-end max-w-4xl mx-auto"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask anything grounded in your documents... (Enter to send, Shift+Enter for newline)"
            className="min-h-[50px] max-h-[140px] resize-none text-sm leading-relaxed"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={!input.trim() || loading}
            size="icon"
            className="size-11 shrink-0 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20"
          >
            <Send className="size-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
