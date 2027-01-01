"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Send, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_URL, authFetch } from "@/lib/api";

const STARTER_PROMPTS = [
  "Recommend open mango batches under BDT 150/kg",
  "What harvests are currently open from Dinajpur?",
  "Which harvest batch is coming soonest?",
  "How should I store fresh Himsagar mangoes at home?",
];

export default function AIAssistantPage() {
  const { data: session, isPending } = authClient.useSession();
  const [openBatchCount, setOpenBatchCount] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am the KrishiHaat Harvest Assistant. Ask me about live open harvest batches, prices in BDT, districts, or crop storage and recipe tips.",
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/api/batches?status=open&availableOnly=true&limit=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.total === "number") {
          setOpenBatchCount(data.total);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const updated = [...messages, { role: "user", content: trimmed }];
    setMessages(updated);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await authFetch("/api/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ messages: updated }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          setError("Please log in to chat with the Harvest Assistant.");
        } else if (res.status === 429) {
          setError("The AI free-tier limit was reached. Please wait a minute and try again.");
        } else {
          setError(data.message || "Could not get a response right now. Please try again.");
        }
        return;
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setError("Network error while contacting KrishiHaat AI. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-foreground">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Harvest Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Powered by Google Gemini using live KrishiHaat database batches and crops
            {openBatchCount !== null ? ` (${openBatchCount} open batches)` : ""}.
          </p>
        </div>
        <Link
          href="/batches"
          className="inline-flex h-9 items-center rounded-lg border border-input bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted"
        >
          Browse Batches
        </Link>
      </div>

      {!isPending && !session?.user && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-accent-soft p-4 text-sm">
          <p className="text-foreground">
            Log in to ask the Harvest Assistant for personalized batch recommendations.
          </p>
          <Link
            href="/login?redirect=/ai-assistant"
            className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Login
          </Link>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading || !session?.user}
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={msg.role === "user" ? "text-right" : "text-left"}
            >
              <div
                className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-left leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Checking live harvests and thinking...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive"
            >
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-border bg-background/60 p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask e.g. 'I need 10 kg of mango in Dhaka this month'..."
            disabled={loading || !session?.user}
            className="h-11 flex-1 rounded-lg border border-input bg-background px-3.5 text-sm text-foreground disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !session?.user}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </main>
  );
}
