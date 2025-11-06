import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { db } from '../../lib/supabase';

interface DocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  doc?: any;
}

const DocumentModal: React.FC<DocumentModalProps> = ({ isOpen, onClose, onSuccess, doc }) => {
  const [form, setForm] = useState({ title: '', type: 'proposal', status: 'draft', amount: '', client_id: '', deal_id: '', number: '', currency: 'RUB', valid_until: '', file_url: '', notes: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (doc) setForm({ title: doc.title || '', type: doc.type || 'proposal', status: doc.status || 'draft', amount: String(doc.amount || ''), client_id: doc.client_id || '', deal_id: doc.deal_id || '', number: doc.number || '', currency: doc.currency || 'RUB', valid_until: doc.valid_until ? String(doc.valid_until).slice(0,10) : '', file_url: doc.file_url || '', notes: doc.notes || '' });
    else setForm({ title: '', type: 'proposal', status: 'draft', amount: '', client_id: '', deal_id: '', number: '', currency: 'RUB', valid_until: '', file_url: '', notes: '' });
  }, [isOpen, doc]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = { ...form, amount: form.amount ? parseFloat(form.amount) : 0, valid_until: form.valid_until || null };
      if (doc) await db.updateDocument(doc.id, payload); else await db.createDocument(payload);
      onSuccess(); onClose();
    } catch (e:any) { alert(e.message || 'Ошибка сохранения'); } finally { setLoading(false); }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{doc ? 'Редактировать документ' : 'Создать документ'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-6">
          <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Название" value={form.title} onChange={e=>setForm({...form, title: e.target.value})} required />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.type} onChange={e=>setForm({...form, type: e.target.value})}>
              <option value="proposal">Коммерческое</option>
              <option value="invoice">Счет</option>
              <option value="contract">Договор</option>
            </select>
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.status} onChange={e=>setForm({...form, status: e.target.value})}>
              <option value="draft">Черновик</option>
              <option value="sent">Отправлено</option>
              <option value="viewed">Просмотрено</option>
              <option value="accepted">Принято</option>
            </select>
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Номер документа" value={form.number} onChange={e=>setForm({...form, number: e.target.value})} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Сумма" type="number" value={form.amount} onChange={e=>setForm({...form, amount: e.target.value})} />
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.currency} onChange={e=>setForm({...form, currency: e.target.value})}>
              <option value="RUB">RUB</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="UAH">UAH</option>
            </select>
            <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" type="date" value={form.valid_until} onChange={e=>setForm({...form, valid_until: e.target.value})} />
          </div>
          <input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ссылка на файл (Storage)" value={form.file_url} onChange={e=>setForm({...form, file_url: e.target.value})} />
          <textarea className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} placeholder="Заметки" value={form.notes} onChange={e=>setForm({...form, notes: e.target.value})} />
          <div className="flex gap-3 pt-2 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">Отмена</button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50">{loading ? 'Сохранение...' : 'Сохранить'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DocumentModal;
