import React, { useEffect, useState } from 'react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{ activeClients: number; activeProjects: number; completedTasks: number; totalRevenue: number } | null>(null);
  const { format } = useCurrency();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await db.getDashboardStats();
        setStats(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Аналитика</h1>
        <p className="text-gray-600 mt-1">KPI и отчеты (для руководителя)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-500 text-sm">Активных клиентов</div>
          <div className="text-3xl font-semibold text-gray-900 mt-1">{loading ? '—' : stats?.activeClients ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-500 text-sm">Активных проектов</div>
          <div className="text-3xl font-semibold text-gray-900 mt-1">{loading ? '—' : stats?.activeProjects ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-500 text-sm">Выполненных задач</div>
          <div className="text-3xl font-semibold text-gray-900 mt-1">{loading ? '—' : stats?.completedTasks ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-500 text-sm">Общий доход</div>
          <div className="text-3xl font-semibold text-gray-900 mt-1">{loading ? '—' : format(stats?.totalRevenue || 0)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {["Доход по менеджерам","Конверсия по этапам","Средний чек","Источники лидов","Длительность сделки","Потерянные сделки"].map((t)=> (
          <div key={t} className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-gray-900 font-medium mb-2">{t}</div>
            <div className="h-40 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Analytics;
