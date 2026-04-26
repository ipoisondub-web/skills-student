"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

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
      const { data: users } = await supabase.rpc('get_users_by_day');
      const { data: queries } = await supabase.rpc('get_queries_by_day');
      const { data: topQueries } = await supabase
        .from('interactions')
        .select('user_response, count')
        .eq('type', 'rag_query')
        .limit(10);
      const { data: funnel } = await supabase
        .from('funnel_events')
        .select('event_step, count')
        .order('event_step');
      
      setStats({
        usersByDay: users || [],
        queriesByDay: queries || [],
        topQueries: topQueries || [],
        funnelData: funnel || [],
      });
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) return <div className="bg-black text-white p-8">Загрузка...</div>;

  // Порядок этапов воронки
  const funnelOrder = ['landing_visit', 'onboarding_start', 'first_rag_query', 'first_sim_completed', 'relocation_info_requested', 'job_offer_interest'];
  const sortedFunnel = funnelOrder.map(step => stats.funnelData.find((f: any) => f.event_step === step)).filter(Boolean);

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-8"> Админ-дашборд Nornickel Vibe</h1>
      
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Новые пользователи по дням</h2>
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
          <h2 className="text-xl font-semibold mb-4">Запросы к RAG по дням</h2>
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
          <h2 className="text-xl font-semibold mb-4"> Популярные вопросы</h2>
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
                  <td className="py-2">{q.user_response?.substring(0, 50)}</td>
                  <td className="py-2">{q.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-gray-900 p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-4"> Воронка конверсии</h2>
          <div className="space-y-4">
            {sortedFunnel.map((step: any, idx: number) => {
              const percent = idx === 0 ? 100 : Math.round((step.count / sortedFunnel[0].count) * 100);
              return (
                <div key={step.event_step}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{step.event_step.replace(/_/g, ' ')}</span>
                    <span>{step.count} ({percent}%)</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-4">
                    <div className="bg-cyan-500 h-4 rounded-full" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
