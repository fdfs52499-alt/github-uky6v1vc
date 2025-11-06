import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Wallet, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';
import PaymentModal from './modals/PaymentModal';
import WithdrawModal from './modals/WithdrawModal';

const Finance: React.FC = () => {
  const [stats, setStats] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    pendingPayments: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0
  });
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [showReports, setShowReports] = useState(false);

  useEffect(() => {
    loadFinanceData();
  }, []);

  const { format: formatAmount, defaultCode, convert } = useCurrency();

  const loadFinanceData = async () => {
    try {
      const paymentsData = await db.getPayments();
      const withdrawalsData = await db.getWithdrawals();

      const allTransactions = [
        ...paymentsData.map(p => ({ ...p, type: 'payment' })),
        ...withdrawalsData.map(w => ({ ...w, type: 'withdrawal', payment_date: w.withdrawal_date, transaction_type: 'expense' }))
      ];

      setPayments(allTransactions);

      const completed = paymentsData.filter(p => p.status === 'completed');
      const pending = paymentsData.filter(p => p.status === 'pending');

      const completedIncome = completed.filter(p => p.transaction_type === 'income');
      const completedExpenses = completed.filter(p => p.transaction_type === 'expense');

      const totalIncome = completedIncome.reduce((sum, p) => sum + convert(p.amount, p.currency || 'EUR', defaultCode), 0);
      const totalExpenses = completedExpenses.reduce((sum, p) => sum + convert(p.amount, p.currency || 'EUR', defaultCode), 0);
      const totalBalance = totalIncome - totalExpenses;
      const pendingAmount = pending.reduce((sum, p) => sum + convert(p.amount, p.currency || 'EUR', defaultCode), 0);

      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      const monthlyIncome = completedIncome
        .filter(p => {
          const paymentDate = new Date(p.payment_date);
          return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
        })
        .reduce((sum, p) => sum + convert(p.amount, p.currency || 'EUR', defaultCode), 0);

      const monthlyExpenses = completedExpenses
        .filter(p => {
          const paymentDate = new Date(p.payment_date);
          return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
        })
        .reduce((sum, p) => sum + convert(p.amount, p.currency || 'EUR', defaultCode), 0);

      setStats({
        totalBalance,
        totalIncome,
        totalExpenses,
        pendingPayments: pendingAmount,
        monthlyIncome,
        monthlyExpenses
      });
    } catch (error) {
      console.error('Error loading finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, fromCode?: string) => {
    return formatAmount(amount, fromCode || 'EUR');
  };

  const getPaymentMethodStats = () => {
    const methods = payments.reduce((acc, payment) => {
      if (payment.status === 'completed' && payment.transaction_type === 'income') {
        const value = convert(payment.amount, payment.currency || 'EUR', defaultCode);
        acc[payment.payment_method] = (acc[payment.payment_method] || 0) + value;
      }
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(methods).map(([method, amount]) => ({
      method,
      amount,
      label: {
        'card': 'Банковские карты',
        'cash': 'Наличные',
        'bank_transfer': 'Банковские переводы',
        'crypto': 'Криптовалюта'
      }[method] || method,
      icon: {
        'card': '💳',
        'cash': '💵',
        'bank_transfer': '🏦',
        'crypto': '₿'
      }[method] || '💰'
    }));
  };

  const recentTransactions = payments
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  const getTransactionLabel = (transaction: any) => {
    if (transaction.type === 'withdrawal') return 'Вывод средств';
    if (transaction.transaction_type === 'income') return 'Доход';
    if (transaction.transaction_type === 'expense') return 'Расход';
    return 'Платеж';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Финансы</h1>
          <p className="text-gray-600 mt-1">Управление финансами и аналитика</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Финансы</h1>
        <p className="text-gray-600 mt-1">Управление финансами и аналитика</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Общий баланс</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.totalBalance)}</p>
              <p className="text-sm text-gray-600 mt-1">Доходы - Расходы</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ожидаемые платежи</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.pendingPayments)}</p>
              <p className="text-sm text-yellow-600 mt-1">В ожидании</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Доход за месяц</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.monthlyIncome)}</p>
              <p className="text-sm text-blue-600 mt-1">Текущий месяц</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Расходы за месяц</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.monthlyExpenses)}</p>
              <p className="text-sm text-red-600 mt-1">Текущий месяц</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Payment Methods Breakdown */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Доходы по способам оплаты</h3>
          <div className="space-y-4">
            {getPaymentMethodStats().map((method, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{method.icon}</span>
                  <div>
                    <p className="font-medium text-gray-900">{method.label}</p>
                    <p className="text-sm text-gray-600">
                      {((method.amount / stats.totalBalance) * 100).toFixed(1)}% от общего дохода
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(method.amount)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Последние транзакции</h3>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    transaction.status === 'completed' ? 'bg-green-100' : 
                    transaction.status === 'pending' ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    {transaction.status === 'completed' ? (
                      <ArrowUpRight className="w-4 h-4 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.type === 'withdrawal' ? 'Вывод средств' : (transaction.invoice_number || `Платеж #${transaction.id.slice(0, 8)}`)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(transaction.payment_date).toLocaleDateString('ru-RU')} • {getTransactionLabel(transaction)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    transaction.transaction_type === 'income' && transaction.status === 'completed' ? 'text-green-600' :
                    transaction.transaction_type === 'expense' || transaction.type === 'withdrawal' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {(transaction.transaction_type === 'expense' || transaction.type === 'withdrawal') ? '-' : '+'}{formatCurrency(transaction.amount, transaction.currency)}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {transaction.status === 'completed' ? (
                      transaction.transaction_type === 'income' ? 'Получено' :
                      transaction.type === 'withdrawal' ? 'Выведено' : 'Оплачено'
                    ) : transaction.status === 'pending' ? 'Ожидается' : 'Отменено'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Быстрые действия</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => setIsPaymentModalOpen(true)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Добавить доход</p>
                <p className="text-sm text-gray-600">Новый платеж</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => setIsPaymentModalOpen(true)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Добавить расход</p>
                <p className="text-sm text-gray-600">Новый расход</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => setIsWithdrawModalOpen(true)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Wallet className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Вывод средств</p>
                <p className="text-sm text-gray-600">На банковский счет</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setShowReports(!showReports)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Отчеты</p>
                <p className="text-sm text-gray-600">Финансовая отчетность</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {showReports && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Финансовый отчет</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-3">Общая статистика</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-gray-700">Всего доходов</span>
                  <span className="font-semibold text-green-600">{formatCurrency(stats.totalIncome)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-gray-700">Всего расходов</span>
                  <span className="font-semibold text-red-600">{formatCurrency(stats.totalExpenses)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-gray-700">Чистая прибыль</span>
                  <span className="font-semibold text-blue-600">{formatCurrency(stats.totalBalance)}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-3">За текущий месяц</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-gray-700">Доходы</span>
                  <span className="font-semibold text-green-600">{formatCurrency(stats.monthlyIncome)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-gray-700">Расходы</span>
                  <span className="font-semibold text-red-600">{formatCurrency(stats.monthlyExpenses)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-gray-700">Прибыль месяца</span>
                  <span className="font-semibold text-blue-600">{formatCurrency(stats.monthlyIncome - stats.monthlyExpenses)}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <h4 className="text-md font-medium text-gray-700 mb-3">Распределение по типам</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-gray-900">Доходы</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalIncome)}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.totalIncome > 0 ? Math.round((stats.totalIncome / (stats.totalIncome + stats.totalExpenses)) * 100) : 0}% от общего объема
                </p>
              </div>
              <div className="p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                  <span className="font-medium text-gray-900">Расходы</span>
                </div>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalExpenses)}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.totalExpenses > 0 ? Math.round((stats.totalExpenses / (stats.totalIncome + stats.totalExpenses)) * 100) : 0}% от общего объема
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>

    <PaymentModal
      isOpen={isPaymentModalOpen}
      onClose={() => setIsPaymentModalOpen(false)}
      onSuccess={loadFinanceData}
    />

    <WithdrawModal
      isOpen={isWithdrawModalOpen}
      onClose={() => setIsWithdrawModalOpen(false)}
      onSuccess={loadFinanceData}
    />
    </>
  );
};

export default Finance;