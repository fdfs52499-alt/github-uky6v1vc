import React, { useState, useEffect } from 'react';
import { X, Wallet, CreditCard } from 'lucide-react';
import { db } from '../../lib/supabase';
import { useCurrency } from '../../hooks/useCurrency';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'EUR' as const,
    withdrawal_method: 'bank_transfer' as const,
    account_details: '',
    description: '',
    withdrawal_date: new Date().toISOString().split('T')[0]
  });
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { getSymbol } = useCurrency();
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadCurrencies();
    }
  }, [isOpen]);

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
      const withdrawalData = {
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        withdrawal_method: formData.withdrawal_method,
        withdrawal_date: formData.withdrawal_date,
        account_details: formData.account_details,
        description: formData.description,
        status: 'pending'
      };

      await db.createWithdrawal(withdrawalData);

      const currencySymbol = '€';
      await db.createActivity({
        action: 'create',
        entity_type: 'withdrawal',
        description: `Запрошен вывод средств на сумму ${formData.amount}${currencySymbol}`
      });

      onSuccess();
      onClose();
      setFormData({
        amount: '',
        currency: 'EUR',
        withdrawal_method: 'bank_transfer',
        account_details: '',
        description: '',
        withdrawal_date: new Date().toISOString().split('T')[0]
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Вывод средств</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
              {/* Amount icon removed to avoid currency confusion */}
                Сумма вывода *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="50000"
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
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Wallet className="w-4 h-4 inline mr-2" />
              Способ вывода
            </label>
            <select
              value={formData.withdrawal_method}
              onChange={(e) => setFormData({ ...formData, withdrawal_method: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="bank_transfer">Банковский перевод</option>
              <option value="card">На карту</option>
              <option value="cash">Наличные</option>
              <option value="crypto">Криптовалюта</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CreditCard className="w-4 h-4 inline mr-2" />
              Реквизиты *
            </label>
            <input
              type="text"
              value={formData.account_details}
              onChange={(e) => setFormData({ ...formData, account_details: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Номер карты или счета"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Комментарий
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Дополнительная информация"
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
              className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Обработка...' : 'Вывести средства'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WithdrawModal;