import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, FolderOpen, CheckCircle, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';

interface DashboardProps {
  setActiveSection: (section: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setActiveSection }) => {
  const [stats, setStats] = useState({
    activeClients: 0,
    activeProjects: 0,
    completedTasks: 0,
    totalRevenue: 0
  });
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const { format: formatAmount } = useCurrency();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, projectsData, activitiesData] = await Promise.all([
        db.getDashboardStats(),
        db.getProjects(),
        db.getActivities()
      ]);

      setStats(statsData);
      setRecentProjects(projectsData);
      setActivities(activitiesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, fromCode?: string) => formatAmount(amount, fromCode || 'EUR');

  const getStatusColor = (status: string) => {
    const colors = {
      'planning': 'bg-gray-100 text-gray-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'testing': 'bg-yellow-100 text-yellow-800',
      'completed': 'bg-green-100 text-green-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'planning': 'Планирование',
      'in_progress': 'В работе',
      'testing': 'Тестирование',
      'completed': 'Завершено'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const dashboardStats = [
    { title: 'Активные клиенты', value: stats.activeClients.toString(), change: '+12%', icon: Users, color: 'blue' },
    { title: 'Проекты в работе', value: stats.activeProjects.toString(), change: '+8%', icon: FolderOpen, color: 'purple' },
    { title: 'Выполненные задачи', value: stats.completedTasks.toString(), change: '+24%', icon: CheckCircle, color: 'green' },
    { title: 'Общий доход', value: formatCurrency(stats.totalRevenue), change: '+18%', icon: TrendingUp, color: 'yellow' },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      purple: 'from-purple-500 to-purple-600',
      green: 'from-green-500 to-green-600',
      yellow: 'from-yellow-500 to-orange-500',
    };
    return colors[color as keyof typeof colors];
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Дашборд</h1>
            <p className="text-gray-600 mt-1">Обзор вашего бизнеса</p>
          </div>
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Дашборд</h1>
          <p className="text-gray-600 mt-1">Обзор вашего бизнеса</p>
        </div>
        <button 
          onClick={() => setActiveSection('projects')}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
        >
          Создать проект
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {dashboardStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-r ${getColorClasses(stat.color)} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Последние проекты</h3>
            {recentProjects.length > 3 && (
              <button
                onClick={() => setShowAllProjects(!showAllProjects)}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                {showAllProjects ? (
                  <>
                    Свернуть
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Показать все ({recentProjects.length})
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
          <div className="space-y-4">
            {(showAllProjects ? recentProjects : recentProjects.slice(0, 3)).map((project, index) => (
              <div key={index} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{project.name}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                    {getStatusLabel(project.status)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{project.client?.name || 'Без клиента'}</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{project.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Активность</h3>
            {activities.length > 5 && (
              <button
                onClick={() => setShowAllActivities(!showAllActivities)}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                {showAllActivities ? (
                  <>
                    Свернуть
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Показать все ({activities.length})
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
          <div className="space-y-4">
            {activities.length > 0 ? (
              (showAllActivities ? activities : activities.slice(0, 5)).map((activity, index) => (
                <div key={activity.id} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    index % 4 === 0 ? 'bg-green-500' :
                    index % 4 === 1 ? 'bg-blue-500' :
                    index % 4 === 2 ? 'bg-purple-500' : 'bg-yellow-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.created_at).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">Нет активности</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;