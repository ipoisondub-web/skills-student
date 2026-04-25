import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import OpenAI from "openai";

const yandexGpt = new OpenAI({
  apiKey: process.env.YANDEX_GPT_API_KEY,
  baseURL: "https://llm.api.cloud.yandex.net/openai/v1",
  defaultHeaders: {
    "x-folder-id": process.env.YANDEX_GPT_FOLDER_ID || "",
  },
});

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    }

    const { data: facts, error } = await supabaseAdmin
      .from("knowledge_base")
      .select("title, content")
      .or(`title.ilike.%${query}%, content.ilike.%${query}%`)
      .limit(5);

    if (error) {
      console.error("Search error:", error);
      return NextResponse.json({ error: "Search failed" }, { status: 500 });
    }

    const context = facts?.map(f => `- ${f.title}: ${f.content}`).join("\n") || "Нет дополнительных фактов.";

    const messages = [
      {
        role: "system",
        content: `Ты — "Северный Бро", дружелюбный и слегка ироничный наставник студентов-практикантов в Норильске. Отвечай на вопросы, используя предоставленные факты, свой юмор и знания. Будь полезен.
Факты: ${context}`,
      },
      {
        role: "user",
        content: query,
      },
    ];

    const modelUri = `gpt://${process.env.YANDEX_GPT_FOLDER_ID}/yandexgpt-lite/latest`;
    const completion = await yandexGpt.chat.completions.create({
      model: modelUri,
      messages: messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const answer = completion.choices[0]?.message?.content || "Не удалось получить ответ от YandexGPT.";
    return NextResponse.json({ answer });
  } catch (err) {
    console.error("YandexGPT API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
