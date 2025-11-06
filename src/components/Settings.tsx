import React, { useEffect, useState } from 'react';
import { db } from '../lib/supabase';

const Settings: React.FC = () => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true); setError(null);
    try { const data = await db.adminListProfiles(); setProfiles(data); }
    catch (e:any) { setError(e.message || 'Недостаточно прав или ошибка RPC'); }
    finally { setLoading(false); }
  };

  const updateRole = async (profileId: string, role: 'admin' | 'manager') => {
    try { await db.adminUpdateUserRole(profileId, role); await load(); }
    catch (e:any) { alert(e.message || 'Ошибка обновления роли'); }
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Настройки и интеграции</h1>
        <p className="text-gray-600 mt-1">Пользователи, роли и интеграции</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-900 font-medium mb-2">Интеграции</div>
          <ul className="text-sm text-gray-700 space-y-2 list-disc ml-5">
            <li>Telegram Bot (скоро)</li>
            <li>Email (SMTP, Gmail API) (скоро)</li>
            <li>Google Calendar / Notion (скоро)</li>
            <li>API сайта / Webhooks (скоро)</li>
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-gray-900 font-medium mb-4">Пользователи и роли</div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={load} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Загрузить пользователей</button>
            {loading && <span className="text-sm text-gray-500">Загрузка...</span>}
            {error && <span className="text-sm text-red-600">{error}</span>}
          </div>
          <div className="space-y-2">
            {profiles.map((p)=> (
              <div key={p.id} className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <div className="font-medium text-gray-900">{p.full_name}</div>
                  <div className="text-sm text-gray-600">{p.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select value={p.role} onChange={(e)=>updateRole(p.id, e.target.value as 'admin' | 'manager')} className="px-3 py-1 border rounded-lg">
                    <option value="manager">manager</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>
            ))}
            {profiles.length === 0 && !loading && <p className="text-sm text-gray-500">Нет данных. Нажмите «Загрузить пользователей».</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
