import React, { useState, useEffect } from 'react';
import { X, FolderOpen, User, Calendar, CheckSquare, CreditCard, Plus, CreditCard as Edit, Trash2 } from 'lucide-react';
import { db } from '../../lib/supabase';
import PaymentModal from './PaymentModal';
import PaymentEditModal from './PaymentEditModal';
import { useCurrency } from '../../hooks/useCurrency';

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: any;
  onSuccess: () => void;
}

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ isOpen, onClose, project, onSuccess }) => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isPaymentEditModalOpen, setIsPaymentEditModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const { format: formatAmount } = useCurrency();

  useEffect(() => {
    if (isOpen && project) {
      loadProjectDetails();
    }
  }, [isOpen, project]);

  const loadProjectDetails = async () => {
    try {
      const [tasksData, paymentsData] = await Promise.all([
        db.getTasks('', 'all', project.id),
        db.getPayments(project.id)
      ]);
      
      setTasks(tasksData);
      setPayments(paymentsData);
    } catch (error) {
      console.error('Error loading project details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskToggle = async (taskId: string, completed: boolean) => {
    try {
      await db.updateTask(taskId, { 
        completed: !completed,
        status: !completed ? 'completed' : 'pending'
      });
      loadProjectDetails();
      onSuccess();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleEditPayment = (payment: any) => {
    setSelectedPayment(payment);
    setIsPaymentEditModalOpen(true);
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот платеж?')) return;
    
    try {
      await db.deletePayment(paymentId);
      loadProjectDetails();
      onSuccess();
    } catch (error) {
      console.error('Error deleting payment:', error);
    }
  };

  const formatCurrency = (amount: number, fromCode?: string) => formatAmount(amount, fromCode || 'EUR');

  const getStatusColor = (status: string) => {
    const colors = {
      'planning': 'bg-gray-100 text-gray-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'testing': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'planning': 'Планирование',
      'in_progress': 'В работе',
      'testing': 'Тестирование',
      'completed': 'Завершено',
      'cancelled': 'Отменено'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getPaymentStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800',
      'failed': 'bg-red-100 text-red-800',
      'cancelled': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusLabel = (status: string) => {
    const labels = {
      'pending': 'Ожидает',
      'completed': 'Завершен',
      'failed': 'Неудачный',
      'cancelled': 'Отменен'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const completedPayments = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, payment) => sum + payment.amount, 0);

  if (!isOpen || !project) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <FolderOpen className="w-6 h-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{project.name}</h2>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(project.status)}`}>
                  {getStatusLabel(project.status)}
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
            {/* Project Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">Клиент</span>
                </div>
                <p className="text-gray-900 font-medium">{project.client?.name || 'Не указан'}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <span className="text-sm font-medium">Бюджет</span>
                </div>
                <p className="text-gray-900 font-medium">
                  {project.budget ? formatCurrency(project.budget) : 'Не указан'}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      // Navigate to Tasks filtered by project
                      window.dispatchEvent(new CustomEvent('navigateToTasks', { detail: { projectId: project.id, projectName: project.name } }));
                      onClose();
                    }}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                  >
                    Задачи проекта
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem('selectedPaymentsProjectId', project.id);
                      window.dispatchEvent(new CustomEvent('navigateToPayments', { detail: { projectId: project.id, projectName: project.name } }));
                      onClose();
                    }}
                    className="px-3 py-1 text-xs bg-purple-100 text-purple-800 rounded hover:bg-purple-200 transition-colors"
                  >
                    Платежи проекта
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">Дедлайн</span>
                </div>
                <p className="text-gray-900 font-medium">
                  {project.deadline ? new Date(project.deadline).toLocaleDateString('ru-RU') : 'Не указан'}
                </p>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Прогресс проекта</span>
                <span className="text-sm font-medium text-gray-900">{project.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${project.progress}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Tasks */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Задачи ({tasks.length})</h3>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <button 
                        onClick={() => handleTaskToggle(task.id, task.completed)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          task.completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 hover:border-blue-500'
                        } transition-colors duration-200`}
                      >
                        {task.completed && <CheckSquare className="w-3 h-3" />}
                      </button>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {task.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {task.assignee?.full_name || 'Не назначен'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <p className="text-gray-500 text-center py-4">Задачи не созданы</p>
                  )}
                </div>
              </div>

              {/* Payments */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Платежи ({payments.length})</h3>
                  <button
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Добавить
                  </button>
                </div>
                
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-green-600 font-medium">Получено</p>
                    <p className="text-lg font-bold text-green-700">{formatCurrency(completedPayments)}</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-blue-600 font-medium">Всего</p>
                    <p className="text-lg font-bold text-blue-700">{formatCurrency(totalPayments)}</p>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {payments.map((payment) => (
                    <div key={payment.id} className="p-3 bg-gray-50 rounded-lg group">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-900">
                          {formatCurrency(payment.amount, payment.currency)}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(payment.status)}`}>
                            {getPaymentStatusLabel(payment.status)}
                          </span>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditPayment(payment)}
                              className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeletePayment(payment.id)}
                              className="p-1 text-red-600 hover:bg-red-100 rounded"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        {payment.description || 'Без описания'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(payment.payment_date).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  ))}
                  {payments.length === 0 && (
                    <p className="text-gray-500 text-center py-4">Платежи не добавлены</p>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            {project.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Описание</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700 leading-relaxed">{project.description}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSuccess={() => {
          loadProjectDetails();
          onSuccess();
        }}
        projectId={project.id}
      />

      <PaymentEditModal
        isOpen={isPaymentEditModalOpen}
        onClose={() => setIsPaymentEditModalOpen(false)}
        onSuccess={() => {
          loadProjectDetails();
          onSuccess();
        }}
        payment={selectedPayment}
      />
    </>
  );
};

export default ProjectDetailModal;