"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const SUGGESTED_QUESTIONS = [
  "What should I work on today?",
  "Show me my high priority tasks.",
  "Which projects are currently active?",
  "Help me prioritize my tasks.",
  "Give me a productivity plan for today.",
  "What tasks should I complete first?",
];

export default function AIAssistantPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askAI(customMessage?: string) {
    const userMessage = (
      customMessage ?? message
    ).trim();

    if (!userMessage || loading) {
      return;
    }

    setLoading(true);
    setError("");

    const userMessageItem: Message = {
      id: Date.now(),
      role: "user",
      content: userMessage,
    };

    setMessages((previous) => [
      ...previous,
      userMessageItem,
    ]);

    setMessage("");

    try {
      const res = await apiPost("/ai/chat", {
        message: userMessage,
      });

      const data = await res.json();

      const assistantResponse =
        data.response ||
        "The AI returned an empty response.";

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: assistantResponse,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      console.error(
        "AI request error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to LifeOS AI."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      askAI();
    }
  }

  function clearChat() {
    setMessage("");
    setMessages([]);
    setError("");
  }

  function goTo(path: string) {
    window.location.href = path;
  }

  return (
    <main className="min-h-screen p-5 md:p-8 lg:p-10">
      <div className="mx-auto max-w-6xl">

        {/* ======================================
            HEADER
        ====================================== */}

        <section className="mb-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                <span className="lifeos-status-dot" />
                LifeOS Intelligence
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                AI Assistant
              </h1>

              <p className="mt-2 max-w-2xl text-sm text-slate-500 md:text-base">
                Your personal productivity assistant,
                connected to your LifeOS workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                onClick={() =>
                  goTo("/")
                }
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600"
              >
                ← Dashboard
              </button>

              {(messages.length > 0 ||
                error) && (
                <button
                  type="button"
                  onClick={clearChat}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  Clear chat
                </button>
              )}

            </div>
          </div>
        </section>

        {/* ======================================
            MAIN LAYOUT
        ====================================== */}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">

          {/* ====================================
              CHAT
          ==================================== */}

          <section className="lifeos-card overflow-hidden">

            {/* Chat Header */}

            <div className="border-b border-slate-100 bg-white/70 px-5 py-5 md:px-6">

              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 text-2xl text-white shadow-lg shadow-indigo-200">
                  🧠
                </div>

                <div className="min-w-0">

                  <div className="flex items-center gap-2">

                    <h2 className="text-lg font-bold text-slate-900">
                      LifeOS AI
                    </h2>

                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-600">
                      Online
                    </span>

                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Ask about tasks, projects,
                    priorities, and productivity.
                  </p>

                </div>

              </div>
            </div>

            {/* Conversation */}

            <div
              className={`min-h-[360px] max-h-[620px] overflow-y-auto p-5 md:p-6 ${
                messages.length === 0
                  ? "flex items-center justify-center"
                  : ""
              }`}
            >

              {messages.length === 0 ? (

                <div className="w-full max-w-xl text-center">

                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 via-purple-50 to-cyan-50 text-4xl shadow-inner">
                    🧠
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    How can I help?
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    I can help you understand your
                    workload, prioritize tasks, review
                    projects, and plan your day.
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-2">

                    {SUGGESTED_QUESTIONS
                      .slice(0, 4)
                      .map(
                        (question) => (
                          <button
                            key={question}
                            type="button"
                            onClick={() =>
                              setMessage(
                                question
                              )
                            }
                            className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            {question}
                          </button>
                        )
                      )}

                  </div>
                </div>

              ) : (

                <div className="space-y-5">

                  {messages.map(
                    (item) => (

                      <div
                        key={item.id}
                        className={`flex gap-3 ${
                          item.role ===
                          "user"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >

                        {item.role ===
                          "assistant" && (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-sm text-white shadow-sm">
                            🧠
                          </div>
                        )}

                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 md:max-w-[75%] ${
                            item.role ===
                            "user"
                              ? "rounded-br-md bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm"
                              : "rounded-bl-md border border-slate-100 bg-slate-50 text-slate-700"
                          }`}
                        >

                          <div
                            className={`mb-1 text-[9px] font-bold uppercase tracking-wider ${
                              item.role ===
                              "user"
                                ? "text-indigo-100"
                                : "text-indigo-500"
                            }`}
                          >
                            {item.role ===
                            "user"
                              ? "You"
                              : "LifeOS AI"}
                          </div>

                          <p className="whitespace-pre-wrap text-sm leading-7">
                            {item.content}
                          </p>

                        </div>
                      </div>
                    )
                  )}

                  {/* Loading message */}

                  {loading && (
                    <div className="flex gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-sm text-white shadow-sm">
                        🧠
                      </div>

                      <div className="rounded-2xl rounded-bl-md border border-slate-100 bg-slate-50 px-4 py-4">

                        <div className="flex items-center gap-1.5">

                          <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-purple-400"
                            style={{
                              animationDelay:
                                "150ms",
                            }}
                          />

                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-cyan-400"
                            style={{
                              animationDelay:
                                "300ms",
                            }}
                          />

                          <span className="ml-2 text-xs font-medium text-slate-400">
                            Thinking...
                          </span>

                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Error */}

            {error && (
              <div className="mx-5 mb-4 rounded-2xl border border-red-100 bg-red-50 p-4 md:mx-6">

                <div className="flex gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm">
                    ⚠️
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs font-bold text-red-700">
                      Unable to get AI response
                    </p>

                    <p className="mt-1 text-xs leading-5 text-red-600">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        askAI()
                      }
                      disabled={
                        !message.trim() ||
                        loading
                      }
                      className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Try Again
                    </button>

                  </div>
                </div>
              </div>
            )}

            {/* Input */}

            <div className="border-t border-slate-100 bg-white/70 p-5 md:p-6">

              <div className="relative">

                <textarea
                  id="ai-message"
                  value={message}
                  onChange={(e) =>
                    setMessage(
                      e.target.value
                    )
                  }
                  onKeyDown={
                    handleKeyDown
                  }
                  placeholder="Ask LifeOS AI something..."
                  rows={3}
                  disabled={loading}
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 pr-32 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    askAI()
                  }
                  disabled={
                    !message.trim() ||
                    loading
                  }
                  className="lifeos-button absolute bottom-3 right-3 px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading
                    ? "Thinking..."
                    : "Ask AI →"}
                </button>

              </div>

              <div className="mt-2 flex items-center justify-between">

                <p className="text-[10px] text-slate-400">
                  Enter to send · Shift + Enter
                  for a new line
                </p>

                <p className="text-[10px] text-slate-400">
                  LifeOS AI
                </p>

              </div>
            </div>

          </section>

          {/* ====================================
              SIDEBAR
          ==================================== */}

          <aside className="space-y-5">

            {/* AI Capabilities */}

            <div className="lifeos-card p-5">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg">
                  ✦
                </div>

                <div>

                  <h3 className="text-sm font-bold text-slate-900">
                    What I can help with
                  </h3>

                  <p className="text-[10px] text-slate-400">
                    LifeOS intelligence
                  </p>

                </div>
              </div>

              <div className="mt-5 space-y-2.5">

                {[
                  [
                    "📋",
                    "Task prioritization",
                  ],
                  [
                    "📅",
                    "Daily planning",
                  ],
                  [
                    "🚀",
                    "Project review",
                  ],
                  [
                    "⚡",
                    "Productivity advice",
                  ],
                  [
                    "🎯",
                    "Focus recommendations",
                  ],
                ].map(
                  ([icon, text]) => (
                    <div
                      key={text}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
                    >

                      <span className="text-sm">
                        {icon}
                      </span>

                      <span className="text-xs font-medium text-slate-600">
                        {text}
                      </span>

                    </div>
                  )
                )}

              </div>
            </div>

            {/* Quick Prompts */}

            <div className="lifeos-card p-5">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-sm font-bold text-slate-900">
                    Quick prompts
                  </h3>

                  <p className="mt-1 text-[10px] text-slate-400">
                    Start a conversation
                  </p>

                </div>

                <span className="text-lg">
                  💡
                </span>
              </div>

              <div className="mt-4 space-y-2">

                {SUGGESTED_QUESTIONS.map(
                  (question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() =>
                        setMessage(
                          question
                        )
                      }
                      className="w-full rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-left text-[11px] font-medium leading-5 text-slate-600 transition hover:border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      {question}
                    </button>
                  )
                )}

              </div>
            </div>

            {/* Data Context */}

            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-purple-50 to-cyan-50 p-5">

              <div className="flex items-center gap-2">

                <span className="text-lg">
                  🔐
                </span>

                <p className="text-xs font-bold text-indigo-700">
                  LifeOS Context
                </p>

              </div>

              <p className="mt-3 text-[11px] leading-5 text-slate-600">
                The AI can use your current tasks,
                projects, and document metadata
                when generating responses.
              </p>

            </div>

          </aside>

        </div>

        {/* ======================================
            FOOTER
        ====================================== */}

        <div className="mt-7 flex flex-col gap-2 border-t border-slate-200 pt-5 text-center text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-left">

          <p>
            LifeOS AI · Personal productivity
            intelligence
          </p>

          <p>
            Powered by your LifeOS workspace
          </p>

        </div>

      </div>
    </main>
  );
}