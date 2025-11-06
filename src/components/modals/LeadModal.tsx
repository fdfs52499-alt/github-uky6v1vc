import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { db } from '../../lib/supabase';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lead?: any;
}

const LeadModal: React.FC<LeadModalProps> = ({ isOpen, onClose, onSuccess, lead }) => {
  const [form, setForm] = useState({
    name: '', company: '', website: '', phone: '', email: '', telegram: '',
    source: 'site', manager_id: '', stage: 'new', budget_potential: '', project_type: '', comments: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(()=>{
    if (!isOpen) return;
    if (lead) {
      setForm({
        name: lead.name || '', company: lead.company || '', website: lead.website || '', phone: lead.phone || '', email: lead.email || '', telegram: lead.telegram || '',
        source: lead.source || 'site', manager_id: lead.manager_id || '', stage: lead.stage || 'new', budget_potential: String(lead.budget_potential || ''), project_type: lead.project_type || '', comments: lead.comments || ''
      });
    } else {
      setForm({ name: '', company: '', website: '', phone: '', email: '', telegram: '', source: 'site', manager_id: '', stage: 'new', budget_potential: '', project_type: '', comments: '' });
    }
  }, [isOpen, lead]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        budget_potential: form.budget_potential ? parseFloat(form.budget_potential) : 0
      } as any;
      if (lead) await db.updateLead(lead.id, payload); else await db.createLead(payload);
      onSuccess();
      onClose();
    } catch (e:any) {
      alert(e.message || 'Ошибка сохранения');
    } finally { setLoading(false); }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{lead ? 'Редактировать лид' : 'Добавить лид'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Имя" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Компания" value={form.company} onChange={e=>setForm({...form, company: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Сайт" value={form.website} onChange={e=>setForm({...form, website: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Телефон" value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Email" type="email" value={form.email} onChange={e=>setForm({...form, email: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Telegram" value={form.telegram} onChange={e=>setForm({...form, telegram: e.target.value})} />
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.source} onChange={e=>setForm({...form, source: e.target.value})}>
              <option value="site">Сайт</option>
              <option value="ads">Реклама</option>
              <option value="telegram">Telegram</option>
              <option value="upwork">Upwork</option>
              <option value="referral">Реферал</option>
            </select>
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.stage} onChange={e=>setForm({...form, stage: e.target.value})}>
              <option value="new">Новый</option>
              <option value="contacted">Контакт установлен</option>
              <option value="discussion">Обсуждение</option>
              <option value="proposal">Коммерческое</option>
              <option value="in_work">В работе</option>
              <option value="closed">Закрыт</option>
            </select>
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Потенциал (сумма)" type="number" value={form.budget_potential} onChange={e=>setForm({...form, budget_potential: e.target.value})} />
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Тип проекта (CRM, e-commerce, SaaS)" value={form.project_type} onChange={e=>setForm({...form, project_type: e.target.value})} />
          </div>
          <textarea className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Комментарии" value={form.comments} onChange={e=>setForm({...form, comments: e.target.value})} />
          <div className="flex gap-3 pt-2 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">Отмена</button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50">{loading ? 'Сохранение...' : 'Сохранить'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadModal;
