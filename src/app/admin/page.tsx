"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { 
  LineChart, Line, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    usersByDay: [],
    queriesByDay: [],
    topQueries: [],
    funnelData: [],
    summary: { totalUsers: 0, totalQueries: 0, totalSimulations: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        // Пользователи по дням
        let usersByDay = [];
        const { data: usersData } = await supabase.rpc('get_users_by_day');
        if (usersData) usersByDay = usersData;

        // Запросы по дням
        let queriesByDay = [];
        const { data: queriesData } = await supabase.rpc('get_queries_by_day');
        if (queriesData) queriesByDay = queriesData;

        // Топ вопросов
        let topQueries = [];
        const { data: topData } = await supabase.rpc('get_top_queries', { limit_count: 10 });
        if (topData) topQueries = topData;

        // Воронка
        let funnelData = [];
        const { data: funnelRes } = await supabase.rpc('get_funnel_steps');
        if (funnelRes) funnelData = funnelRes;

        // Сводка
        const { count: totalUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
        const { count: totalQueries } = await supabase.from('interactions').select('*', { count: 'exact', head: true }).eq('type', 'rag_query');
        const { count: totalSimulations } = await supabase.from('interactions').select('*', { count: 'exact', head: true }).eq('type', 'voice_sim');

        setStats({
          usersByDay,
          queriesByDay,
          topQueries,
          funnelData,
          summary: { totalUsers: totalUsers || 0, totalQueries: totalQueries || 0, totalSimulations: totalSimulations || 0 }
        });
      } catch (err) {
        console.error('Error loading stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Загрузка статистики...</div>;
  }

  // Расчёт конверсии для воронки
  const funnelSteps = ['landing_visit', 'onboarding_start', 'first_rag_query', 'first_sim_completed', 'relocation_info_requested', 'job_offer_interest'];
  const funnelWithPercent = funnelSteps.map(step => {
    const stepData = stats.funnelData.find(f => f.event_step === step);
    const count = stepData?.count || 0;
    const percent = stats.funnelData[0]?.count ? Math.round((count / stats.funnelData[0].count) * 100) : 0;
    return { event_step: step, count, percent };
  }).filter(s => s.count > 0);

  const COLORS = ['#0ea5e9', '#06b6d4', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center"> Админ-дашборд Nornickel Vibe</h1>

        {/* Карточки со сводкой */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 p-6 rounded-xl border border-cyan-500/30">
            <div className="text-cyan-400 text-2xl mb-2"></div>
            <div className="text-3xl font-bold">{stats.summary.totalUsers}</div>
            <div className="text-gray-400">Всего пользователей</div>
          </div>
          <div className="bg-gray-900 p-6 rounded-xl border border-cyan-500/30">
            <div className="text-cyan-400 text-2xl mb-2"></div>
            <div className="text-3xl font-bold">{stats.summary.totalQueries}</div>
            <div className="text-gray-400">Запросов к RAG</div>
          </div>
          <div className="bg-gray-900 p-6 rounded-xl border border-cyan-500/30">
            <div className="text-cyan-400 text-2xl mb-2"></div>
            <div className="text-3xl font-bold">{stats.summary.totalSimulations}</div>
            <div className="text-gray-400">Голосовых симуляций</div>
          </div>
        </div>

        {/* График пользователей */}
        {stats.usersByDay.length > 0 && (
          <div className="bg-gray-900 p-6 rounded-xl mb-8">
            <h2 className="text-xl font-semibold mb-4">Новые пользователи по дням</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.usersByDay}>
                <CartesianGrid stroke="#333" />
                <XAxis dataKey="date" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: '#1f1f1f', border: 'none' }} />
                <Line type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* График запросов */}
        {stats.queriesByDay.length > 0 && (
          <div className="bg-gray-900 p-6 rounded-xl mb-8">
            <h2 className="text-xl font-semibold mb-4">Запросы к RAG по дням</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.queriesByDay}>
                <CartesianGrid stroke="#333" />
                <XAxis dataKey="date" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: '#1f1f1f', border: 'none' }} />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Топ вопросов */}
        {stats.topQueries.length > 0 && (
          <div className="bg-gray-900 p-6 rounded-xl mb-8">
            <h2 className="text-xl font-semibold mb-4"> Самые частые вопросы</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="py-3">Вопрос</th>
                    <th className="py-3">Количество</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topQueries.map((q, i) => (
                    <tr key={i} className="border-b border-gray-800">
                      <td className="py-2">{q.query_text?.substring(0, 60)}</td>
                      <td className="py-2">{q.query_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Воронка продаж */}
        {funnelWithPercent.length > 0 && (
          <div className="bg-gray-900 p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4"> Воронка конверсии</h2>
            <div className="space-y-4">
              {funnelWithPercent.map((step, idx) => (
                <div key={step.event_step}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{step.event_step.replace(/_/g, ' ')}</span>
                    <span>{step.count} ({step.percent}%)</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-4">
                    <div className="bg-cyan-500 h-4 rounded-full" style={{ width: `${step.percent}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 text-center text-gray-400 text-sm">
               Коэффициент конверсии: от посещения лендинга до заявки на работу
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
