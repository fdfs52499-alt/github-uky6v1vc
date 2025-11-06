import React, { useEffect, useMemo, useState } from 'react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';
import { Plus } from 'lucide-react';

const stages = [
  { id: 'new', title: 'Новый контакт' },
  { id: 'contacted', title: 'Переговоры' },
  { id: 'proposal', title: 'Коммерческое предложение' },
  { id: 'awaiting', title: 'Ожидает ответа' },
  { id: 'in_work', title: 'В работе' },
  { id: 'closed', title: 'Завершён / Отказ' },
];

const Pipeline: React.FC = () => {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ client_id: '', client_name: '', amount: '', source: 'site', stage: 'new' });
  const [clients, setClients] = useState<any[]>([]);
  const { format } = useCurrency();

  useEffect(() => { load(); loadClients(); }, []);

  const load = async () => {
    try {
      const data = await db.getDeals();
      setDeals(data);
    } finally { setLoading(false); }
  };
  const loadClients = async () => {
    try { const data = await db.getClients(); setClients(data); } catch {}
  };

  const onDrop = async (dealId: string, newStage: string) => {
    try { await db.updateDealStage(dealId, newStage); await load(); } catch {}
  };

  const grouped = stages.map(s => ({ stage: s.id, title: s.title, items: deals.filter(d => (d.stage || 'new') === s.id) }));
  const totals = useMemo(() => Object.fromEntries(grouped.map(g => [g.stage, g.items.reduce((sum, i)=> sum + (i.amount||0), 0)])), [deals]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Воронка продаж</h1>
        <p className="text-gray-600 mt-1">Канбан-доска по стадиям</p>
      </div>
      <div className="flex justify-end">
        <button className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2" onClick={()=>setCreating(true)}><Plus className="w-4 h-4" /> Новая сделка</button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {stages.map(s=> <div key={s.id} className="h-64 bg-gray-100 rounded animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {grouped.map(col => (
            <div key={col.stage} className="bg-white rounded-xl shadow-sm p-3"
              onDragOver={(e)=>e.preventDefault()}
              onDrop={(e)=>{ const id = e.dataTransfer.getData('deal'); onDrop(id, col.stage); }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-gray-900">{col.title}</div>
                <div className="text-sm text-gray-600">{format(totals[col.stage] || 0)}</div>
              </div>
              <div className="space-y-2 min-h-64">
                {col.items.map(item => (
                  <div key={item.id} draggable onDragStart={(e)=>e.dataTransfer.setData('deal', item.id)}
                    className="border border-gray-200 rounded p-3 hover:shadow-sm cursor-grab active:cursor-grabbing">
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-gray-900">{item.client_name}</div>
                      <div className="text-sm text-gray-600">{format(item.amount || 0)}</div>
                    </div>
                    <div className="text-xs text-gray-500">Источник: {item.source || '—'}</div>
                  </div>
                ))}
                {col.items.length === 0 && <div className="text-xs text-gray-400">Нет сделок</div>}
              </div>
            </div>
          ))}
        </div>
      )}
      {creating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Новая сделка</h2>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200" onClick={()=>setCreating(false)}>✕</button>
            </div>
            <div className="p-6 space-y-6">
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.client_id} onChange={e=>{
                const id = e.target.value; const c = clients.find(x=>x.id===id);
                setForm({...form, client_id: id, client_name: c?.name || ''});
              }}>
                <option value="">Выберите клиента</option>
                {clients.map(c=> <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Сумма" type="number" value={form.amount} onChange={e=>setForm({...form, amount: e.target.value})} />
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.source} onChange={e=>setForm({...form, source: e.target.value})}>
                <option value="site">Сайт</option>
                <option value="ads">Реклама</option>
                <option value="telegram">Telegram</option>
                <option value="upwork">Upwork</option>
                <option value="referral">Реферал</option>
              </select>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.stage} onChange={e=>setForm({...form, stage: e.target.value})}>
                {stages.map(s=> <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2 justify-end p-6">
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200" onClick={()=>setCreating(false)}>Отмена</button>
              <button className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200" onClick={async ()=>{ await db.createDeal({ ...form, amount: form.amount ? parseFloat(form.amount) : 0 }); setCreating(false); await load(); }}>Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pipeline;
