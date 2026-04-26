"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white font-pixel relative overflow-hidden">
      {/* Пиксельный фон */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\' width=\'32\' height=\'32\' fill=\'white\'%3E%3Crect width=\'2\' height=\'2\'/%3E%3C/svg%3E")',
          backgroundSize: "32px 32px"
        }}
      ></div>

      {/* Северное сияние */}
      <motion.div
        className="absolute top-0 left-0 w-full h-64 bg-gradient-to-r from-cyan-400 to-blue-500 blur-3xl opacity-30"
        animate={{ x: ["-10%", "10%"], y: ["-5%", "5%"] }}
        transition={{ repeat: Infinity, duration: 10, repeatType: "reverse" }}
      ></motion.div>

      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Шапка (только название) */}
        <div className="flex justify-between items-center mb-16">
          <span className="text-2xl font-bold text-cyan-400 pixel-text">Nornickel Vibe</span>
          <Link href="/chat" className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-md transition font-mono">
            Перейти в приложение →
          </Link>
        </div>

        {/* Герой — яркий заголовок */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h1 className="text-7xl md:text-8xl font-extrabold mb-6 leading-tight drop-shadow-[0_0_15px_rgba(6,182,212,0.8)]">
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent animate-pulse">
              Стань частью<br />северного движения
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-10 font-mono max-w-2xl mx-auto">
            Цифровой помощник для студентов-практикантов Норильска. Прокачай soft skills,
            узнай о жизни в Заполярье, сделай карьеру в Норникеле.
          </p>
          <Link href="/chat" className="inline-block px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-xl font-bold hover:scale-105 transition shadow-lg shadow-cyan-500/30">
            🚀 Начать путь
          </Link>
        </div>

        {/* Преимущества */}
        <div className="grid md:grid-cols-3 gap-8 pixel-bg p-8 rounded-2xl border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
          {[
            { title: "RAG-ассистент 24/7", desc: "Задай вопрос о практике, зарплатах, северных надбавках — ответит ИИ на основе реальных фактов." },
            { title: "Голосовые симуляции", desc: "Тренируй soft skills в реальных рабочих ситуациях. Отвечай голосом — получай оценку." },
            { title: "Карьерный трек", desc: "Узнай, как стать мастером участка или начальником цеха в 28 лет. Стажировки и целевое обучение." },
          ].map((item, idx) => (
            <div key={idx} className="bg-black/60 p-6 rounded-xl border border-cyan-500/20 hover:border-cyan-500/50 transition">
              <div className="text-4xl mb-3">✨</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Призыв */}
        <div className="text-center mt-20">
          <Link href="/chat" className="inline-block px-10 py-4 bg-cyan-600 rounded-full text-xl font-bold shadow-lg hover:bg-cyan-500 transition">
            💬 Перейти в чат с «Северным Бро»
          </Link>
        </div>
      </div>

      <style jsx>{`
        .font-pixel { font-family: 'Courier New', monospace; }
        .pixel-text { text-shadow: 2px 2px 0 #000; letter-spacing: 2px; }
        .pixel-bg { background-image: repeating-linear-gradient(0deg, rgba(6,182,212,0.1) 0px, rgba(6,182,212,0.1) 1px, transparent 1px, transparent 8px); }
        @keyframes pulse {
          0%, 100% { opacity: 1; text-shadow: 0 0 10px #0ea5e9; }
          50% { opacity: 0.9; text-shadow: 0 0 25px #0ea5e9; }
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
