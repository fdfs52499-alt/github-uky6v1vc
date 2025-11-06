import React, { useState, useEffect } from 'react';
import { Plus, Search, Calendar, User, Clock, AlertCircle, CheckCircle2, Eye, Trash2, Pencil } from 'lucide-react';
import { db } from '../lib/supabase';
import TaskModal from './modals/TaskModal';
import TaskDetailModal from './modals/TaskDetailModal';

interface TasksProps {
  searchQuery?: string;
}

const Tasks: React.FC<TasksProps> = ({ searchQuery = '' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    loadTasks();
    loadProjects();
    
    // Check if we need to filter by a specific project
    const selectedProjectId = localStorage.getItem('selectedProjectId');
    if (selectedProjectId) {
      setProjectFilter(selectedProjectId);
      localStorage.removeItem('selectedProjectId');
      localStorage.removeItem('selectedProjectName');
    }
    
    // Listen for navigation events from Projects page
    const handleNavigateToTasks = (event: any) => {
      setProjectFilter(event.detail.projectId);
    };
    
    window.addEventListener('navigateToTasks', handleNavigateToTasks);
    return () => window.removeEventListener('navigateToTasks', handleNavigateToTasks);
  }, [searchQuery, statusFilter, projectFilter, searchTerm]);

  const loadTasks = async () => {
    try {
      const data = await db.getTasks(searchQuery || searchTerm, statusFilter, projectFilter);
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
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
  const handleTaskToggle = async (taskId: string, completed: boolean) => {
    try {
      await db.updateTask(taskId, { 
        completed: !completed,
        status: !completed ? 'completed' : 'pending'
      });
      loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
    setIsEditMode(false);
  };

  const handleTaskEdit = (task: any) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
    setIsEditMode(true);
  };

  const handleTaskDelete = async (taskId: string) => {
    if (!confirm('Удалить задачу?')) return;
    try {
      await db.deleteTask(taskId);
      loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      'high': 'bg-red-100 text-red-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'low': 'bg-green-100 text-green-800'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityLabel = (priority: string) => {
    const labels = {
      'high': 'Высокий',
      'medium': 'Средний',
      'low': 'Низкий'
    };
    return labels[priority as keyof typeof labels] || priority;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'in_progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'pending': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'in_progress': 'В работе',
      'completed': 'Выполнено',
      'pending': 'Ожидает'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const filteredTasks = tasks.filter(task =>
    !searchTerm || (
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.project?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignee?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Задачи</h1>
            <p className="text-gray-600 mt-1">Управление задачами и их выполнением</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Задачи</h1>
          <p className="text-gray-600 mt-1">Управление задачами и их выполнением</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Создать задачу
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Поиск задач..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>Все статусы</option>
              <option value="pending">Ожидает</option>
              <option value="in_progress">В работе</option>
              <option value="completed">Выполнено</option>
            </select>
            <select
              onChange={(e)=>{
                const v = e.target.value;
                if (v === 'today') {
                  const today = new Date();
                  const y = today.getFullYear();
                  const m = today.getMonth();
                  const d = today.getDate();
                  const filtered = tasks.filter(t => t.due_date && new Date(t.due_date).getFullYear()===y && new Date(t.due_date).getMonth()===m && new Date(t.due_date).getDate()===d);
                  setTasks(filtered);
                } else {
                  loadTasks();
                }
              }}
              className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Все сроки</option>
              <option value="today">Сегодня</option>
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

        <div className="p-6">
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div key={task.id} className={`border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all duration-200 cursor-pointer ${task.completed ? 'opacity-75' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => handleTaskToggle(task.id, task.completed)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      task.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-blue-500'
                    } transition-colors duration-200`}>
                      {task.completed && <CheckCircle2 className="w-3 h-3" />}
                    </button>
                    <div onClick={() => handleTaskClick(task)} className="flex-1">
                      <h3 className={`text-lg font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {task.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{truncateText(task.description)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleTaskClick(task); }}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="Подробнее"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleTaskEdit(task); }}
                      className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-200"
                      title="Редактировать"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleTaskDelete(task.id); }}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="Удалить"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getPriorityColor(task.priority)}`}>
                      {getPriorityLabel(task.priority)}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                      {getStatusLabel(task.status)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {task.assignee?.full_name || 'Не назначен'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {task.due_date ? new Date(task.due_date).toLocaleDateString('ru-RU') : 'Не указан'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {task.project?.name || 'Без проекта'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    {task.due_date && new Date(task.due_date) < new Date() && !task.completed && (
                      <div className="flex items-center gap-1 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        Просрочено
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <TaskModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onSuccess={loadTasks}
    />

    <TaskDetailModal
      isOpen={isDetailModalOpen}
      onClose={() => setIsDetailModalOpen(false)}
      task={selectedTask}
      onUpdate={loadTasks}
      editMode={isEditMode}
    />
    </>
  );
};

export default Tasks;