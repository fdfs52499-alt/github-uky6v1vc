import React, { useState, useEffect } from 'react';
import { Plus, Search, CreditCard, Calendar, Filter, Eye, CreditCard as Edit, Trash2 } from 'lucide-react';
import { db } from '../lib/supabase';
import PaymentModal from './modals/PaymentModal';
import PaymentEditModal from './modals/PaymentEditModal';
import { useCurrency } from '../hooks/useCurrency';

interface PaymentsProps {
  searchQuery?: string;
}

const Payments: React.FC<PaymentsProps> = ({ searchQuery = '' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [payments, setPayments] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  useEffect(() => {
    loadPayments();
    loadProjects();

    // Apply project filter if set from navigation
    const selectedProjectId = localStorage.getItem('selectedPaymentsProjectId') || localStorage.getItem('selectedProjectId');
    if (selectedProjectId) {
      setProjectFilter(selectedProjectId);
      localStorage.removeItem('selectedPaymentsProjectId');
    }

    const handleNavigateToPayments = (event: any) => {
      if (event?.detail?.projectId) {
        setProjectFilter(event.detail.projectId);
      }
    };
    window.addEventListener('navigateToPayments', handleNavigateToPayments);
    return () => window.removeEventListener('navigateToPayments', handleNavigateToPayments);
  }, [searchQuery, searchTerm, statusFilter, methodFilter]);

  const { format: formatAmount } = useCurrency();
  const [projectFilter, setProjectFilter] = useState('all');

  const loadPayments = async () => {
    try {
      const data = await db.getPayments(projectFilter !== 'all' ? projectFilter : undefined);
      let filtered = data;

      // Apply search filter
      const query = searchQuery || searchTerm;
      if (query) {
        filtered = filtered.filter(payment =>
          payment.description?.toLowerCase().includes(query.toLowerCase()) ||
          payment.invoice_number?.toLowerCase().includes(query.toLowerCase()) ||
          payment.project?.name?.toLowerCase().includes(query.toLowerCase())
        );
      }

      // Apply status filter
      if (statusFilter !== 'all') {
        filtered = filtered.filter(payment => payment.status === statusFilter);
      }

      // Apply method filter
      if (methodFilter !== 'all') {
        filtered = filtered.filter(payment => payment.payment_method === methodFilter);
      }

      setPayments(filtered);
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const data = await db.getProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const handleEditPayment = (payment: any) => {
    setSelectedPayment(payment);
    setIsEditModalOpen(true);
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот платеж?')) return;
    
    try {
      await db.deletePayment(paymentId);
      loadPayments();
    } catch (error) {
      console.error('Error deleting payment:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800',
      'failed': 'bg-red-100 text-red-800',
      'cancelled': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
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

  const getMethodLabel = (method: string) => {
    const labels = {
      'card': 'Банковская карта',
      'cash': 'Наличные',
      'bank_transfer': 'Банковский перевод',
      'crypto': 'Криптовалюта'
    };
    return labels[method as keyof typeof labels] || method;
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return '💳';
      case 'cash':
        return '💵';
      case 'bank_transfer':
        return '🏦';
      case 'crypto':
        return '₿';
      default:
        return '💰';
    }
  };

  const formatCurrency = (amount: number, fromCode?: string) => formatAmount(amount, fromCode || 'EUR');

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Платежи</h1>
            <p className="text-gray-600 mt-1">Управление платежами и транзакциями</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Платежи</h1>
            <p className="text-gray-600 mt-1">Управление платежами и транзакциями</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Добавить платеж
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Поиск платежей..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-2">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Все статусы</option>
                  <option value="pending">Ожидает</option>
                  <option value="completed">Завершен</option>
                  <option value="failed">Неудачный</option>
                  <option value="cancelled">Отменен</option>
                </select>
                <select 
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Все способы</option>
                  <option value="card">Карта</option>
                  <option value="cash">Наличные</option>
                  <option value="bank_transfer">Перевод</option>
                  <option value="crypto">Криптовалюта</option>
                </select>
                <select 
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Все проекты</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Платеж
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Тип
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Проект
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Сумма
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Способ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Дата
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Статус
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {payment.invoice_number || `Платеж #${payment.id.slice(0, 8)}`}
                        </div>
                        <div className="text-sm text-gray-500">
                          {payment.description || 'Без описания'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        payment.transaction_type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {payment.transaction_type === 'income' ? 'Доход' : 'Расход'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {payment.project?.name || 'Без проекта'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">
                        {formatCurrency(payment.amount, payment.currency)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getMethodIcon(payment.payment_method)}</span>
                        <span className="text-sm text-gray-900">
                          {getMethodLabel(payment.payment_method)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(payment.payment_date).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                        {getStatusLabel(payment.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditPayment(payment)}
                          className="text-blue-600 hover:text-blue-900 transition-colors duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePayment(payment.id)}
                          className="text-red-600 hover:text-red-900 transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadPayments}
      />

      <PaymentEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={loadPayments}
        payment={selectedPayment}
      />
    </>
  );
};

export default Payments;