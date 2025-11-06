import React, { useState, useEffect } from 'react';
import { X, CreditCard, Calendar, FileText } from 'lucide-react';
import { db } from '../../lib/supabase';
import { useCurrency } from '../../hooks/useCurrency';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  projectId?: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onSuccess, projectId }) => {
  const [formData, setFormData] = useState({
    project_id: projectId || '',
    amount: '',
    payment_method: 'card' as const,
    payment_date: new Date().toISOString().split('T')[0],
    status: 'pending' as const,
    transaction_type: 'income' as const,
    currency: 'EUR' as const,
    description: '',
    invoice_number: ''
  });
  const [projects, setProjects] = useState<any[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { getSymbol } = useCurrency();
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (!projectId) {
        loadProjects();
      }
      loadCurrencies();
    }
    if (projectId) {
      setFormData(prev => ({ ...prev, project_id: projectId }));
    }
  }, [isOpen, projectId]);

  const loadProjects = async () => {
    try {
      const data = await db.getProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadCurrencies = async () => {
    try {
      const data = await db.getCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Error loading currencies:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const paymentData = {
        ...formData,
        amount: parseFloat(formData.amount),
        invoice_number: formData.invoice_number || null
      };

      await db.createPayment(paymentData);
      const currencySymbol = '€';
      const actionType = formData.transaction_type === 'income' ? 'доход' : 'расход';
      await db.createActivity({
        action: 'create',
        entity_type: 'payment',
        description: `Добавлен ${actionType} на сумму ${formData.amount}${currencySymbol}`
      });
      
      onSuccess();
      onClose();
      setFormData({
        project_id: projectId || '',
        amount: '',
        payment_method: 'card',
        payment_date: new Date().toISOString().split('T')[0],
        status: 'pending',
        transaction_type: 'income',
        currency: 'EUR',
        description: '',
        invoice_number: ''
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels = {
      'card': 'Банковская карта',
      'cash': 'Наличные',
      'bank_transfer': 'Банковский перевод',
      'crypto': 'Криптовалюта'
    };
    return labels[method as keyof typeof labels] || method;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'pending': 'Ожидает',
      'completed': 'Завершен',
      'failed': 'Неудачный',
      'cancelled': 'Отменен'
    };
    return labels[status as keyof typeof labels] || status;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {formData.transaction_type === 'income' ? 'Добавить доход' : 'Добавить расход'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!projectId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Проект *
              </label>
              <select
                value={formData.project_id}
                onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Выберите проект</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Тип транзакции *
            </label>
            <select
              value={formData.transaction_type}
              onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="income">Доход</option>
              <option value="expense">Расход</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Сумма *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="175000"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Валюта *
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} ({currency.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <CreditCard className="w-4 h-4 inline mr-2" />
                Способ оплаты
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="card">Банковская карта</option>
                <option value="cash">Наличные</option>
                <option value="bank_transfer">Банковский перевод</option>
                <option value="crypto">Криптовалюта</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Дата платежа
              </label>
              <input
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Статус
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Ожидает</option>
                <option value="completed">Завершен</option>
                <option value="failed">Неудачный</option>
                <option value="cancelled">Отменен</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-2" />
              Номер счета
            </label>
            <input
              type="text"
              value={formData.invoice_number}
              onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="INV-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Описание
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Первый этап оплаты - 50%"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Создание...' : (formData.transaction_type === 'income' ? 'Добавить доход' : 'Добавить расход')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;