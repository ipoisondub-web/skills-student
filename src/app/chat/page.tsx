"use client";

import { useState } from "react";
import { VoiceInput } from "@/components/voice/VoiceInput";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askBot = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      const data = await res.json();
      setAnswer(data.answer || "Ошибка");
    } catch (err) {
      setAnswer("Не удалось связаться с ботом");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceTranscript = (text: string) => {
    setQuery(text);
    askBot(text);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-gray-900 p-6 rounded-xl shadow-xl">
        <h1 className="text-3xl font-bold text-blue-400 mb-4 text-center">
          Северный Бро
        </h1>
        <div className="flex gap-2">
          <textarea
            className="flex-1 p-2 rounded bg-gray-800 text-white border border-gray-700"
            rows={3}
            placeholder="Спроси меня о Норильске..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <VoiceInput onTranscript={handleVoiceTranscript} disabled={loading} />
        </div>
        <button
          onClick={() => askBot(query)}
          disabled={loading}
          className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition"
        >
          {loading ? "Думаю..." : "Спросить"}
        </button>
        {answer && (
          <div className="mt-4 p-3 bg-gray-800 rounded">
            <p className="text-sm text-gray-300">{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
