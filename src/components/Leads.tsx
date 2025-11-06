import React, { useEffect, useState } from 'react';
import { Plus, Search, Filter, Pencil, Trash2 } from 'lucide-react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';
import LeadModal from './modals/LeadModal';

const Leads: React.FC = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const { format } = useCurrency();
  const [open, setOpen] = useState(false);
  const [editLead, setEditLead] = useState<any>(null);

  useEffect(() => {
    loadLeads();
  }, [searchTerm, stageFilter, sourceFilter]);

  const loadLeads = async () => {
    try {
      const data = await db.getLeads(searchTerm, stageFilter, sourceFilter);
      setLeads(data);
    } catch (e) {
      console.error('Error loading leads', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Лиды</h1>
          <p className="text-gray-600 mt-1">Первичные контакты и источники</p>
        </div>
        <button onClick={()=>{ setEditLead(null); setOpen(true); }} className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Добавить лид
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Поиск по имени, компании, телефону, email"
              className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <select value={stageFilter} onChange={e=>setStageFilter(e.target.value)} className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <option value="all">Все этапы</option>
              <option value="new">Новый</option>
              <option value="contacted">Контакт установлен</option>
              <option value="discussion">Обсуждение</option>
              <option value="proposal">Коммерческое</option>
              <option value="in_work">В работе</option>
              <option value="closed">Закрыт</option>
            </select>
            <select value={sourceFilter} onChange={e=>setSourceFilter(e.target.value)} className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <option value="all">Все источники</option>
              <option value="site">Сайт</option>
              <option value="ads">Реклама</option>
              <option value="telegram">Telegram</option>
              <option value="upwork">Upwork</option>
              <option value="referral">Реферал</option>
            </select>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1,2,3].map(i=> <div key={i} className="h-20 bg-gray-200 rounded" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {leads.map((lead)=> (
                <div key={lead.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{lead.name} {lead.company && `• ${lead.company}`}</div>
                      <div className="text-sm text-gray-600">Источник: {lead.source || '—'} • Этап: {lead.stage}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm text-gray-700">Потенциал: {format(lead.budget_potential || 0)}</div>
                      <button title="Редактировать" className="p-2 text-gray-500 hover:text-blue-600" onClick={()=>{ setEditLead(lead); setOpen(true); }}>
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button title="Удалить" className="p-2 text-gray-500 hover:text-red-600" onClick={async ()=>{ if (confirm('Удалить лид?')) { await db.deleteLead(lead.id); loadLeads(); } }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {lead.comments && (
                    <div className="text-sm text-gray-600 mt-2">{lead.comments}</div>
                  )}
                </div>
              ))}
              {leads.length === 0 && <p className="text-gray-500">Лиды не найдены</p>}
            </div>
          )}
        </div>
      </div>
      <LeadModal isOpen={open} onClose={()=>setOpen(false)} onSuccess={loadLeads} lead={editLead} />
    </div>
  );
};

export default Leads;
