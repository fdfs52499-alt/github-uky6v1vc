import React, { useEffect, useState } from 'react';
import { X, User, Mail, Phone, MapPin, Building, Calendar, FileText } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';
import { db } from '../../lib/supabase';

interface ClientDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: any;
}

const ClientDetailModal: React.FC<ClientDetailModalProps> = ({ isOpen, onClose, client }) => {
  const { format: formatAmount } = useCurrency();
  const [timeline, setTimeline] = useState<any[]>([]);
  const [note, setNote] = useState('');
  useEffect(()=>{
    const load = async () => {
      if (isOpen && client?.id) {
        try { const data = await db.getClientActivities(client.id); setTimeline(data); } catch {}
      }
    };
    load();
  }, [isOpen, client?.id]);
  if (!isOpen || !client) return null;

  const getStatusColor = (status: string) => {
    const colors = {
      'active': 'bg-green-100 text-green-800',
      'potential': 'bg-yellow-100 text-yellow-800',
      'inactive': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'active': 'Активный',
      'potential': 'Потенциальный',
      'inactive': 'Неактивный'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getAvatar = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-lg">
              {getAvatar(client.name)}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{client.name}</h2>
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(client.status)}`}>
                {getStatusLabel(client.status)}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Контактная информация</h3>
              
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Контактное лицо</p>
                  <p className="font-medium text-gray-900">{client.contact_person}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{client.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Телефон</p>
                  <p className="font-medium text-gray-900">{client.phone || 'Не указан'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Дополнительная информация</h3>
              
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Город</p>
                  <p className="font-medium text-gray-900">{client.city || 'Не указан'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Адрес</p>
                  <p className="font-medium text-gray-900">{client.address || 'Не указан'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Дата создания</p>
                  <p className="font-medium text-gray-900">
                    {new Date(client.created_at).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {client.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Заметки
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed">{client.notes}</p>
              </div>
            </div>
          )}

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">0</p>
              <p className="text-sm text-blue-600">Проектов</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{formatAmount(0)}</p>
              <p className="text-sm text-green-600">Общий доход</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">0</p>
              <p className="text-sm text-purple-600">Задач</p>
            </div>
          </div>

          {/* Timeline & Follow-up */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">История</h3>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {timeline.map(item => (
                <div key={item.id} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="mt-1 w-2 h-2 rounded-full bg-blue-500"></span>
                  <div>
                    <div>{item.description}</div>
                    <div className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString('ru-RU')}</div>
                  </div>
                </div>
              ))}
              {timeline.length === 0 && <p className="text-sm text-gray-500">Событий пока нет</p>}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={e=>setNote(e.target.value)} className="flex-1 input" placeholder="Добавить заметку/фоллоу-ап" />
              <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={async ()=>{ if (!note.trim()) return; await db.createActivity({ action: 'create', entity_type: 'client', entity_id: client.id, description: note }); setNote(''); const data = await db.getClientActivities(client.id); setTimeline(data); }}>Добавить</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDetailModal;