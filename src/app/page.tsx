"use client";

import { useEffect, useState } from "react";
import { TelegramLogin } from "@/components/auth/TelegramLogin";
import { supabase } from "@/lib/supabase/client";

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      // Здесь можно получить текущего пользователя, например, из localStorage или сессии
      // Упрощённо: ищем последнего залогиненного по tg_id в localStorage
      const tgId = localStorage.getItem('tg_id');
      if (tgId) {
        const { data } = await supabase.from('users').select('*').eq('tg_id', tgId).single();
        setUser(data);
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  if (loading) return <div className="text-white">Загрузка...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Вход через Telegram</h1>
          <TelegramLogin />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-gray-800 p-4 rounded-lg mb-4">
          <p>👋 Привет, {user.name}! (tg_id: {user.tg_id})</p>
          <button
            onClick={() => {
              localStorage.removeItem('tg_id');
              window.location.reload();
            }}
            className="mt-2 bg-red-600 px-3 py-1 rounded text-sm"
          >
            Выйти
          </button>
        </div>
        <div className="bg-gray-900 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-2">Северный Бро</h2>
          <p>Задай вопрос о Норильске, практике, зарплатах...</p>
          {/* Здесь ваш чат-интерфейс */}
        </div>
      </div>
    </div>
  );
}
