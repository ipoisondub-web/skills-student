"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({
    usersByDay: [],
    queriesByDay: [],
    topQueries: [],
    funnelData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      // 1. Пользователи по дням
      const { data: usersData } = await supabase
        .from('users')
        .select('created_at')
        .order('created_at', { ascending: true });
      
      if (usersData) {
        const map = new Map();
        usersData.forEach(u => {
          const date = u.created_at.split('T')[0];
          map.set(date, (map.get(date) || 0) + 1);
        });
        const usersByDay = Array.from(map.entries()).map(([date, count]) => ({ date, count }));
        setStats(prev => ({ ...prev, usersByDay }));
      }

      // 2. Запросы к RAG по дням
      const { data: queriesData } = await supabase
        .from('interactions')
        .select('created_at')
        .eq('type', 'rag_query')
        .order('created_at', { ascending: true });
      
      if (queriesData) {
        const map = new Map();
        queriesData.forEach(q => {
          const date = q.created_at.split('T')[0];
          map.set(date, (map.get(date) || 0) + 1);
        });
        const queriesByDay = Array.from(map.entries()).map(([date, count]) => ({ date, count }));
        setStats(prev => ({ ...prev, queriesByDay }));
      }

      // 3. Топ вопросов
      const { data: topData } = await supabase
        .from('interactions')
        .select('user_response')
        .eq('type', 'rag_query')
        .not('user_response', 'is', null)
        .limit(100);
      
      if (topData) {
        const freq = new Map();
        topData.forEach(item => {
          const text = item.user_response.substring(0, 50);
          freq.set(text, (freq.get(text) || 0) + 1);
        });
        const topQueries = Array.from(freq.entries())
          .map(([user_response, count]) => ({ user_response, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);
        setStats(prev => ({ ...prev, topQueries }));
      }

      // 4. Воронка – получаем все события и группируем вручную
      const { data: eventsData } = await supabase
        .from('funnel_events')
        .select('event_step');
      
      if (eventsData) {
        const freq = new Map();
        eventsData.forEach(e => {
          freq.set(e.event_step, (freq.get(e.event_step) || 0) + 1);
        });
        const funnelData = Array.from(freq.entries()).map(([event_step, count]) => ({ event_step, count }));
        setStats(prev => ({ ...prev, funnelData }));
      }

      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Загрузка статистики...</div>;
  }

  // Порядок этапов воронки
  const funnelOrder = ['landing_visit', 'onboarding_start', 'first_rag_query', 'first_sim_completed', 'relocation_info_requested', 'job_offer_interest'];
  const sortedFunnel = funnelOrder
    .map(step => stats.funnelData.find((f: any) => f.event_step === step))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-8">📊 Админ-дашборд Nornickel Vibe</h1>
      
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">👥 Новые пользователи по дням</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.usersByDay}>
              <CartesianGrid stroke="#333" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#0ea5e9" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">💬 Запросы к RAG по дням</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.queriesByDay}>
              <CartesianGrid stroke="#333" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">🔥 Популярные вопросы</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="py-2">Вопрос</th>
                  <th className="py-2">Кол-во</th>
                </tr>
              </thead>
              <tbody>
                {stats.topQueries.map((q: any, idx: number) => (
                  <tr key={idx} className="border-b border-gray-800">
                    <td className="py-2">{q.user_response}</td>
                    <td className="py-2">{q.count}</td>
                  </tr>
                ))}
                {stats.topQueries.length === 0 && (
                  <tr><td colSpan={2} className="py-4 text-center text-gray-500">Нет данных</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">📈 Воронка конверсии</h2>
          {sortedFunnel.length === 0 ? (
            <p className="text-gray-400">Пока нет данных. Используйте приложение, чтобы собрать статистику.</p>
          ) : (
            <div className="space-y-4">
              {sortedFunnel.map((step: any, idx: number) => {
                const percent = idx === 0 ? 100 : Math.round((step.count / sortedFunnel[0].count) * 100);
                return (
                  <div key={step.event_step}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize">{step.event_step.replace(/_/g, ' ')}</span>
                      <span>{step.count} ({percent}%)</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-4">
                      <div className="bg-cyan-500 h-4 rounded-full transition-all" style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
