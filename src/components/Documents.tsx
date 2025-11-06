import React, { useEffect, useState } from 'react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';
import DocumentModal from './modals/DocumentModal';

const Documents: React.FC = () => {
  const [docs, setDocs] = useState<any[]>([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const { format } = useCurrency();
  const [open, setOpen] = useState(false);
  const [editDoc, setEditDoc] = useState<any>(null);

  useEffect(()=>{ load(); }, [status]);

  const load = async () => {
    try {
      const data = await db.getDocuments(status);
      setDocs(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Документы</h1>
        <p className="text-gray-600 mt-1">КП, счета и договоры</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200 flex items-center gap-3 justify-between">
          <select value={status} onChange={e=>setStatus(e.target.value)} className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
            <option value="all">Все</option>
            <option value="sent">Отправлено</option>
            <option value="viewed">Просмотрено</option>
            <option value="accepted">Принято</option>
          </select>
          <button onClick={()=>{ setEditDoc(null); setOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded">Создать документ</button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="animate-pulse space-y-3">{[1,2,3].map(i=> <div key={i} className="h-16 bg-gray-200 rounded" />)}</div>
          ) : (
            <div className="space-y-3">
              {docs.map(doc => (
                <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{doc.title}</div>
                      <div className="text-sm text-gray-600">Тип: {doc.type} • Статус: {doc.status}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm text-gray-700">{format(doc.amount || 0)}</div>
                      <button className="text-blue-600" onClick={()=>{ setEditDoc(doc); setOpen(true); }}>Редактировать</button>
                      <button className="text-red-600" onClick={async ()=>{ if (confirm('Удалить документ?')) { await db.deleteDocument(doc.id); load(); } }}>Удалить</button>
                    </div>
                  </div>
                </div>
              ))}
              {docs.length === 0 && <p className="text-gray-500">Документы не найдены</p>}
            </div>
          )}
        </div>
      </div>
      <DocumentModal isOpen={open} onClose={()=>setOpen(false)} onSuccess={load} doc={editDoc} />
    </div>
  );
};

export default Documents;
