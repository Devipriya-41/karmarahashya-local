"use client";

import * as React from "react";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { ScrollArea } from "@/shared/ui/scroll-area";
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
  chunkId?: number | string;
  bookTitle?: string;
  documentTitle?: string;
  author?: string | null;
  authority?: string | null;
  chapter?: string | null;
  page?: number;
  score: number;
  content: string;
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
  {
    label: "💼 Career & Vocation",
    query: "What combinations in the 10th house determine career success and executive vocation (Karmajīva)?",
  },
  {
    label: "💍 Marriage & Compatibility",
    query: "How do we evaluate marriage occurrence versus sustenance using Upapada Lagna?",
  },
  {
    label: "✈️ Foreign Travel",
    query: "What planetary placements in the 9th and 12th houses indicate foreign travel and overseas residence?",
  },
  {
    label: "🌿 Health & Vitality",
    query: "How does classical astrology differentiate between 6th house diseases and 8th house chronic transformations?",
  },
  {
    label: "🕊️ Pitṛ Doṣa Guidance",
    query: "How is Pitṛ Doṣa diagnosed and what are the canonical remedies in Praśna Mārga?",
  },
];

export function RAGChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "॥ ॐ गं गणपतये नमः ॥\n\nWelcome to **Karmarahasya**.\n\nHow can the classical Vedic scriptures guide you today? Ask any question about your career, marriage, health, or life path below.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [expandedSources, setExpandedSources] = React.useState<Record<string, boolean>>({});
  const [topK, setTopK] = React.useState(6);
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
        }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer || "No response received.",
          sources: data.sources || [],
          model: data.model,
          isMock: data.isMock,
        },
      ]);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to fetch response";
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `⚠️ Error: ${errorMsg}. Please check your database connection or try again.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content:
          "॥ ॐ गं गणपतये नमः ॥\n\nHow can the classical scriptures guide you today? Ask any question below.",
      },
    ]);
  };

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-sm">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-amber-500" />
              <CardTitle className="text-base font-serif">
                Vedic Astrology Guidance
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Authentic answers grounded in classical Jyotisha scriptures
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConfig(!showConfig)}
              className="h-8 text-xs cursor-pointer"
            >
              <SlidersHorizontal className="size-3.5 mr-1" />
              Options
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Trash2 className="size-3.5 mr-1" />
              Clear
            </Button>
          </div>
        </div>

        {/* Options Drawer */}
        {showConfig && (
          <div className="mt-3 pt-3 border-t border-border/40 flex flex-wrap items-center gap-4 text-xs text-muted-foreground animate-in fade-in-50">
            <div className="flex items-center gap-2">
              <span>Scriptural Depth (Passages):</span>
              <input
                type="number"
                min="2"
                max="12"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded border border-border bg-background text-foreground text-xs"
              />
            </div>
            <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/30">
              Corpus: Classical Vedic Canon
            </Badge>
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Quick Topic Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground mr-1">Topics:</span>
          {PRESET_QUERIES.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSend(p.query)}
              disabled={loading}
              className="text-xs px-2.5 py-1 rounded-full border border-border/60 bg-muted/30 hover:bg-muted/80 text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <ScrollArea className="h-[460px] pr-3 rounded-xl border border-border/40 bg-muted/10 p-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-sm ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="size-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                    <Bot className="size-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground font-medium rounded-br-xs shadow-xs"
                      : "bg-background border border-border/60 text-foreground rounded-bl-xs shadow-xs"
                  }`}
                >
                  <div className="whitespace-pre-wrap text-[13px] font-sans">
                    {msg.content}
                  </div>

                  {/* Grounded Classical Sources */}
                  {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/40">
                      <button
                        onClick={() => toggleSources(msg.id)}
                        className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        <BookOpen className="size-3.5" />
                        <span>
                          {msg.sources.length} Scriptural {msg.sources.length === 1 ? "Reference" : "References"} Consulted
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
                              key={idx}
                              className="p-2.5 rounded-lg bg-muted/30 border border-border/60 text-xs text-foreground/90 space-y-1 shadow-2xs"
                            >
                              <div className="flex items-center justify-between font-medium">
                                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                                  <FileText className="size-3" />
                                  [Reference #{idx + 1}] {src.bookTitle || src.documentTitle || "Classical Text"}
                                </span>
                                <Badge variant="secondary" className="text-[10px] h-5">
                                  Page {src.page || 1}
                                </Badge>
                              </div>
                              {src.author && (
                                <div className="text-[10px] text-muted-foreground">
                                  Author: {src.author} {src.chapter ? `| Chapter: ${src.chapter}` : ""}
                                </div>
                              )}
                              <p className="text-muted-foreground text-[11px] leading-relaxed line-clamp-3 italic">
                                &quot;{src.content}&quot;
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {msg.model && (
                    <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>Classical Jyotisha Guidance</span>
                      <span>Vedic Wisdom Canon</span>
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
              <div className="flex gap-3 justify-start">
                <div className="size-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0 shadow-sm animate-pulse">
                  <Bot className="size-4" />
                </div>
                <div className="bg-muted/40 border border-border/50 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 text-muted-foreground">
                  <span className="size-2 rounded-full bg-amber-500 animate-bounce" />
                  <span className="size-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="size-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs ml-1 font-medium font-serif">
                    Consulting sacred classical scriptures...
                  </span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        </ScrollArea>

        {/* Query Input Box */}
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask your astrological question here..."
            className="min-h-[50px] max-h-[120px] resize-none text-xs leading-relaxed"
            disabled={loading}
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="h-[50px] px-4 cursor-pointer bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
