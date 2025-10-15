"use client";
import { useState, useRef, useEffect } from "react";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hej! Ställ en fråga om sprinklerregelverket 💧\nEx: 'Vad gäller för kallager enligt SS-EN 12845 och SBF 120?'",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Något gick fel");
      }

      const data = (await res.json()) as ChatMessage;
      setMessages([...newMessages, data]);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "okänt fel";
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Tyvärr, ett fel uppstod: " + message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-6">
      <div className="w-full max-w-2xl space-y-4">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold">SprinklerAI 💧</h1>
          <p className="text-sm text-gray-600">
            Fråga om SS-EN 12845, SBF 120 och SBF 501 (Fas 1 utan dokumentbaserad
            sökning).
          </p>
        </header>

        <div
          ref={scrollRef}
          className="border rounded-xl p-4 h-[60vh] overflow-y-auto bg-gray-50"
        >
          {messages.map((m, i) => (
            <div
              key={i}
              className={`mb-3 ${
                m.role === "user" ? "text-right" : "text-left"
              }`}
            >
              <div
                className={`inline-block px-3 py-2 rounded-xl whitespace-pre-wrap ${
                  m.role === "user" ? "bg-blue-100" : "bg-green-100"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-left">
              <span className="inline-block px-3 py-2 rounded-xl bg-green-100">
                Skriver…
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            className="flex-1 border p-3 rounded-xl"
            placeholder='Skriv t.ex. "Vad gäller för torrör i ouppvärmda utrymmen?"'
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="px-5 py-3 rounded-xl bg-blue-600 text-white disabled:opacity-60"
          >
            Skicka
          </button>
        </div>

        <footer className="text-xs text-gray-500 text-center">
          Obs: Denna fas använder allmän kunskap i modellen, inte uppladdade
          dokument än.
        </footer>
      </div>
    </main>
  );
}
