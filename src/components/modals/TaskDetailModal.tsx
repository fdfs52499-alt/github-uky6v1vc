import React, { useState } from 'react';
import { X, CheckCircle2, User, Calendar, AlertCircle, Camera, Upload, Trash2 } from 'lucide-react';
import { db } from '../../lib/supabase';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: any;
  onUpdate: () => void;
  editMode?: boolean;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ isOpen, onClose, task, onUpdate, editMode = false }) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<any>(null);

  if (!isOpen || !task) return null;

  React.useEffect(() => {
    if (!task) return;
    setForm({
      title: task.title || '',
      description: task.description || '',
      assignee_id: task.assignee_id || '',
      project_id: task.project_id || '',
      priority: task.priority || 'medium',
      status: task.status || 'pending',
      due_date: task.due_date ? String(task.due_date).slice(0, 10) : '',
    });
  }, [task]);

  const handleToggleComplete = async () => {
    try {
      await db.updateTask(task.id, { 
        completed: !task.completed,
        status: !task.completed ? 'completed' : 'pending'
      });
      onUpdate();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleSave = async () => {
    if (!form) return;
    try {
      await db.updateTask(task.id, {
        ...form,
        due_date: form.due_date || null,
      });
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    setUploading(true);
    
    // Simulate photo upload (in real app, upload to storage)
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setPhotos(prev => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    
    setTimeout(() => setUploading(false), 1000);
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleToggleComplete}
              className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                task.completed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 hover:border-blue-500'
              } transition-colors duration-200`}
            >
              {task.completed && <CheckCircle2 className="w-4 h-4" />}
            </button>
            {editMode ? (
              <input
                value={form?.title || ''}
                onChange={(e)=>setForm((f:any)=>({...f, title: e.target.value}))}
                className="text-xl font-semibold text-gray-900 border-b border-gray-300 focus:outline-none"
              />
            ) : (
              <h2 className={`text-xl font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                {task.title}
              </h2>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status and Priority */}
          <div className="flex items-center gap-4">
            {editMode ? (
              <>
                <select value={form?.priority} onChange={(e)=>setForm((f:any)=>({...f, priority: e.target.value}))} className={`px-3 py-1 text-sm font-medium rounded-full border`}>
                  <option value="low">Низкий</option>
                  <option value="medium">Средний</option>
                  <option value="high">Высокий</option>
                </select>
                <select value={form?.status} onChange={(e)=>setForm((f:any)=>({...f, status: e.target.value}))} className={`px-3 py-1 text-sm font-medium rounded-full border`}>
                  <option value="pending">Ожидает</option>
                  <option value="in_progress">В работе</option>
                  <option value="completed">Выполнено</option>
                </select>
              </>
            ) : (
              <>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getPriorityColor(task.priority)}`}>
                  <AlertCircle className="w-4 h-4 inline mr-1" />
                  {getPriorityLabel(task.priority)}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(task.status)}`}>
                  {getStatusLabel(task.status)}
                </span>
              </>
            )}
          </div>

          {/* Task Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-600">
                <User className="w-5 h-5" />
                <span className="font-medium">Исполнитель:</span>
                {editMode ? (
                  <input value={form?.assignee_id || ''} onChange={(e)=>setForm((f:any)=>({...f, assignee_id: e.target.value}))} className="border px-2 py-1 rounded" placeholder="ID профиля" />
                ) : (
                  <span>{task.assignee?.full_name || 'Не назначен'}</span>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Срок:</span>
                {editMode ? (
                  <input type="date" value={form?.due_date || ''} onChange={(e)=>setForm((f:any)=>({...f, due_date: e.target.value}))} className="border px-2 py-1 rounded" />
                ) : (
                  <span>
                    {task.due_date ? new Date(task.due_date).toLocaleDateString('ru-RU') : 'Не указан'}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-gray-600">
                <span className="font-medium">Проект:</span>
                {editMode ? (
                  <input value={form?.project_id || ''} onChange={(e)=>setForm((f:any)=>({...f, project_id: e.target.value}))} className="ml-2 border px-2 py-1 rounded" placeholder="ID проекта" />
                ) : (
                  <span className="ml-2">{task.project?.name || 'Без проекта'}</span>
                )}
              </div>
              
              <div className="text-gray-600">
                <span className="font-medium">Создано:</span>
                <span className="ml-2">
                  {new Date(task.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Описание</h3>
            {editMode ? (
              <textarea value={form?.description || ''} onChange={(e)=>setForm((f:any)=>({...f, description: e.target.value}))} className="w-full border rounded p-3" rows={4} placeholder="Подробное описание задачи" />
            ) : (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {task.description || 'Описание не указано'}
                </p>
              </div>
            )}
          </div>

          {/* Photos Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Фотографии</h3>
              <label className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer transition-colors duration-200">
                <Camera className="w-4 h-4" />
                Добавить фото
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploading && (
              <div className="flex items-center gap-2 text-blue-600 mb-4">
                <Upload className="w-4 h-4 animate-pulse" />
                <span>Загрузка фотографий...</span>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo}
                    alt={`Task photo ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              
              {photos.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Фотографии не добавлены</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            {editMode ? (
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200"
              >
                Сохранить
              </button>
            ) : (
              <button
                onClick={handleToggleComplete}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  task.completed
                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {task.completed ? 'Отметить как невыполненную' : 'Отметить как выполненную'}
              </button>
            )}
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;