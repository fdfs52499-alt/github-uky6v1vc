import React, { useState, useEffect } from 'react';
import { Plus, Search, Star, MessageCircle, Calendar, ThumbsUp, ThumbsDown } from 'lucide-react';
import { db } from '../lib/supabase';
import ReviewModal from './modals/ReviewModal';

interface ReviewsProps {
  searchQuery?: string;
}

const Reviews: React.FC<ReviewsProps> = ({ searchQuery = '' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [searchQuery, searchTerm]);

  const loadReviews = async () => {
    try {
      const data = await db.getReviews(searchQuery || searchTerm);
      setReviews(data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAvatar = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      'published': 'Опубликован',
      'pending': 'На модерации',
      'hidden': 'Скрыт'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'published': 'bg-green-100 text-green-800',
      'pending': 'bg-yellow-100 text-yellow-800',
      'hidden': 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const getAverageRating = () => {
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  const filteredReviews = reviews.filter(review =>
    !searchTerm || (
      review.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.project?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.content?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Отзывы</h1>
            <p className="text-gray-600 mt-1">Отзывы клиентов о выполненных проектах</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="animate-pulse space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-6">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-16 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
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
          <h1 className="text-3xl font-bold text-gray-900">Отзывы</h1>
          <p className="text-gray-600 mt-1">Отзывы клиентов о выполненных проектах</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-2">
              <div className="flex">{renderStars(Math.round(parseFloat(getAverageRating())))}</div>
              <span className="text-lg font-semibold text-gray-900">{getAverageRating()}</span>
              <span className="text-sm text-gray-500">({reviews.length} отзывов)</span>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Добавить отзыв
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Поиск отзывов..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Все рейтинги</option>
              <option>5 звезд</option>
              <option>4 звезды</option>
              <option>3 звезды</option>
              <option>2 звезды</option>
              <option>1 звезда</option>
            </select>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            {filteredReviews.map((review) => (
              <div key={review.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                      {getAvatar(review.client?.name || 'Client')}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{review.client?.name || 'Неизвестный клиент'}</h3>
                      <p className="text-sm text-gray-600">{review.project?.name || 'Неизвестный проект'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">{renderStars(review.rating)}</div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(review.status)}`}>
                      {getStatusLabel(review.status)}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  {review.title && (
                    <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                  )}
                  <p className="text-gray-700 leading-relaxed">{review.content}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      Проект: {review.project?.name || 'Не указан'}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(review.created_at).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                      <ThumbsUp className="w-4 h-4" />
                      {review.helpful_count || 0}
                    </button>
                    <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600 transition-colors duration-200">
                      <ThumbsDown className="w-4 h-4" />
                      0
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <ReviewModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onSuccess={loadReviews}
    />
    </>
  );
};

export default Reviews;