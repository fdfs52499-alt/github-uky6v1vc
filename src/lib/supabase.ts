import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

const isSupabaseConfigured = supabaseUrl !== 'https://placeholder.supabase.co' && supabaseAnonKey !== 'placeholder-key';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Mock data for when Supabase is not configured
const mockClients = [
  {
    id: '1',
    name: 'ООО "Технологии Будущего"',
    contact_person: 'Иван Петров',
    email: 'ivan@techfuture.ru',
    phone: '+7 (495) 123-45-67',
    city: 'Москва',
    address: 'ул. Тверская, д. 1',
    status: 'active',
    notes: 'Крупный клиент, работаем уже 2 года',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    name: 'ИП Сидоров А.В.',
    contact_person: 'Алексей Сидоров',
    email: 'alex@sidorov.ru',
    phone: '+7 (812) 987-65-43',
    city: 'Санкт-Петербург',
    address: 'Невский пр., д. 100',
    status: 'potential',
    notes: 'Потенциальный клиент, ведем переговоры',
    created_at: '2024-02-01T14:30:00Z',
    updated_at: '2024-02-01T14:30:00Z'
  }
];

const mockProjects = [
  {
    id: '1',
    name: 'Разработка корпоративного сайта',
    description: 'Создание современного корпоративного сайта с админ-панелью',
    client_id: '1',
    manager_id: '1',
    budget: 350000,
    status: 'in_progress',
    progress: 65,
    start_date: '2024-01-20',
    deadline: '2024-03-15',
    created_at: '2024-01-20T09:00:00Z',
    updated_at: '2024-02-15T16:20:00Z',
    client: { name: 'ООО "Технологии Будущего"' },
    manager: { full_name: 'Анна Менеджерова' }
  },
  {
    id: '2',
    name: 'Мобильное приложение',
    description: 'Разработка мобильного приложения для iOS и Android',
    client_id: '2',
    manager_id: '1',
    budget: 500000,
    status: 'planning',
    progress: 15,
    start_date: '2024-02-10',
    deadline: '2024-05-30',
    created_at: '2024-02-10T11:00:00Z',
    updated_at: '2024-02-10T11:00:00Z',
    client: { name: 'ИП Сидоров А.В.' },
    manager: { full_name: 'Анна Менеджерова' }
  }
];

const mockTasks = [
  {
    id: '1',
    title: 'Создать дизайн главной страницы',
    description: 'Разработать современный дизайн главной страницы сайта',
    project_id: '1',
    assignee_id: '1',
    priority: 'high',
    status: 'in_progress',
    due_date: '2024-02-25',
    completed: true,
    created_at: '2024-01-22T10:00:00Z',
    updated_at: '2024-02-15T14:30:00Z',
    project: { name: 'Разработка корпоративного сайта' },
    assignee: { full_name: 'Дмитрий Дизайнеров' }
  },
  {
    id: '2',
    title: 'Настроить базу данных',
    description: 'Создать и настроить структуру базы данных',
    project_id: '1',
    assignee_id: '2',
    priority: 'medium',
    status: 'pending',
    due_date: '2024-02-20',
    completed: false,
    created_at: '2024-01-25T09:00:00Z',
    updated_at: '2024-02-18T17:45:00Z',
    project: { name: 'Разработка корпоративного сайта' },
    assignee: { full_name: 'Сергей Разработчиков' }
  }
];

const mockReviews = [
  {
    id: '1',
    client_id: '1',
    project_id: '1',
    rating: 5,
    title: 'Отличная работа!',
    content: 'Команда выполнила проект на высшем уровне. Все сроки соблюдены, качество превосходное.',
    status: 'published',
    helpful_count: 3,
    created_at: '2024-02-10T15:30:00Z',
    updated_at: '2024-02-10T15:30:00Z',
    client: { name: 'ООО "Технологии Будущего"' },
    project: { name: 'Разработка корпоративного сайта' }
  }
];

const mockActivities = [
  {
    id: '1',
    user_id: '1',
    action: 'create',
    entity_type: 'project',
    entity_id: '1',
    description: 'Создан новый проект: Разработка корпоративного сайта',
    created_at: '2024-01-20T09:00:00Z',
    user: { full_name: 'Анна Менеджерова' }
  },
  {
    id: '2',
    user_id: '1',
    action: 'create',
    entity_type: 'client',
    entity_id: '1',
    description: 'Добавлен новый клиент: ООО "Технологии Будущего"',
    created_at: '2024-01-15T10:00:00Z',
    user: { full_name: 'Анна Менеджерова' }
  }
];

const mockPayments = [
  {
    id: '1',
    project_id: '1',
    amount: 175000,
    payment_method: 'card',
    payment_date: '2024-02-01',
    status: 'completed',
    description: 'Первый этап оплаты - 50%',
    invoice_number: 'INV-001',
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z'
  },
  {
    id: '2',
    project_id: '1',
    amount: 175000,
    payment_method: 'cash',
    payment_date: '2024-03-01',
    status: 'pending',
    description: 'Второй этап оплаты - 50%',
    invoice_number: 'INV-002',
    created_at: '2024-02-15T14:00:00Z',
    updated_at: '2024-02-15T14:00:00Z'
  }
];

// New mock entities for CRM extensions
const mockLeads = [
  {
    id: 'l1',
    name: 'Павел Иванов',
    company: 'ООО Пример',
    website: 'example.ru',
    phone: '+7 999 111-22-33',
    email: 'pavel@example.ru',
    telegram: '@pavel',
    source: 'site',
    manager_id: '1',
    stage: 'new',
    budget_potential: 200000,
    project_type: 'crm',
    comments: 'Оставил заявку с сайта',
    created_at: '2024-02-10T10:00:00Z',
    updated_at: '2024-02-10T10:00:00Z'
  }
];

const mockDeals = [
  {
    id: 'd1',
    client_name: 'ИП Сидоров',
    amount: 350000,
    source: 'referral',
    manager_id: '1',
    stage: 'contacted',
    updated_at: '2024-02-12T12:00:00Z'
  },
  {
    id: 'd2',
    client_name: 'ООО ТехноТрейд',
    amount: 120000,
    source: 'ads',
    manager_id: '1',
    stage: 'proposal',
    updated_at: '2024-02-14T18:40:00Z'
  }
];

const mockDocuments = [
  {
    id: 'doc1',
    title: 'КП на разработку CRM',
    type: 'proposal',
    status: 'sent',
    amount: 350000,
    client_id: '1',
    deal_id: 'd1',
    created_at: '2024-02-12T12:30:00Z'
  }
];

// Helper functions for database operations
export const db = {
  // Profiles
  async getProfile(userId: string) {
    if (!isSupabaseConfigured) {
      return {
        id: '1',
        user_id: userId,
        full_name: 'Анна Менеджерова',
        email: 'anna@company.ru',
        role: 'manager',
        avatar_url: null,
        company: 'CRM Company',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      };
    }

    // First try to get existing profile
    let { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .single();
    
    // If multiple profiles exist, delete duplicates and keep the first one
    if (error && error.code === 'PGRST116') {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId);
      
      if (profiles && profiles.length > 1) {
        // Keep the first profile, delete the rest
        const keepProfile = profiles[0];
        const deleteIds = profiles.slice(1).map(p => p.id);
        
        await supabase
          .from('profiles')
          .delete()
          .in('id', deleteIds);
        
        return keepProfile;
      }
    }
    
    if (error) throw error;
    return data;
  },

  async createProfile(profile: any) {
    if (!isSupabaseConfigured) {
      return {
        id: '1',
        ...profile,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    // Check if profile already exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', profile.user_id)
      .single();
    
    if (existing) {
      return existing;
    }
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Clients
  async getClients(searchQuery?: string) {
    if (!isSupabaseConfigured) {
      let filtered = mockClients;
      if (searchQuery) {
        filtered = mockClients.filter(client =>
          client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          client.contact_person.toLowerCase().includes(searchQuery.toLowerCase()) ||
          client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (client.phone || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      return filtered;
    }

    let query = supabase
      .from('clients')
      .select('*');
    
    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,contact_person.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`);
    }
    
    const { data, error } = await query
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createClient(client: any) {
    if (!isSupabaseConfigured) {
      const newClient = {
        id: Date.now().toString(),
        ...client,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      mockClients.unshift(newClient);
      return newClient;
    }

    const { data, error } = await supabase
      .from('clients')
      .insert(client)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateClient(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const clientIndex = mockClients.findIndex(c => c.id === id);
      if (clientIndex !== -1) {
        mockClients[clientIndex] = { ...mockClients[clientIndex], ...updates, updated_at: new Date().toISOString() };
        return mockClients[clientIndex];
      }
      throw new Error('Client not found');
    }

    const { data, error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteClient(id: string) {
    if (!isSupabaseConfigured) {
      const clientIndex = mockClients.findIndex(c => c.id === id);
      if (clientIndex !== -1) {
        mockClients.splice(clientIndex, 1);
        return true;
      }
      throw new Error('Client not found');
    }

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Projects
  async getProjects(searchQuery?: string, statusFilter?: string) {
    if (!isSupabaseConfigured) {
      // Calculate progress based on tasks
      const projectsWithProgress = mockProjects.map(project => {
        const projectTasks = mockTasks.filter(task => task.project_id === project.id);
        const completedTasks = projectTasks.filter(task => task.completed);
        const progress = projectTasks.length > 0 ? Math.round((completedTasks.length / projectTasks.length) * 100) : 0;
        
        return { ...project, progress };
      });
      
      let filtered = projectsWithProgress;
      if (searchQuery) {
        filtered = projectsWithProgress.filter(project =>
          project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          project.client?.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      if (statusFilter && statusFilter !== 'all') {
        filtered = filtered.filter(project => project.status === statusFilter);
      }
      return filtered;
    }

    let query = supabase
      .from('projects')
      .select(`
        *,
        client:clients(name),
        manager:profiles(full_name),
        tasks(id, completed)
      `);
    
    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%`);
    }
    
    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }
    
    const { data, error } = await query
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // Calculate progress for each project
    const projectsWithProgress = data?.map(project => {
      const tasks = project.tasks || [];
      const completedTasks = tasks.filter((task: any) => task.completed);
      const progress = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
      
      return { ...project, progress };
    }) || [];
    
    return projectsWithProgress;
  },

  async createProject(project: any) {
    if (!isSupabaseConfigured) {
      const newProject = {
        id: Date.now().toString(),
        ...project,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        client: { name: 'Mock Client' },
        manager: { full_name: 'Mock Manager' }
      };
      mockProjects.unshift(newProject);
      return newProject;
    }

    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select(`
        *,
        client:clients(name),
        manager:profiles(full_name)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateProject(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const projectIndex = mockProjects.findIndex(p => p.id === id);
      if (projectIndex !== -1) {
        mockProjects[projectIndex] = { ...mockProjects[projectIndex], ...updates, updated_at: new Date().toISOString() };
        return mockProjects[projectIndex];
      }
      throw new Error('Project not found');
    }

    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        client:clients(name),
        manager:profiles(full_name)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Tasks
  async getTasks(searchQuery?: string, statusFilter?: string, projectFilter?: string) {
    if (!isSupabaseConfigured) {
      let filtered = mockTasks;
      if (searchQuery) {
        filtered = mockTasks.filter(task =>
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.project?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.assignee?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      if (statusFilter && statusFilter !== 'all') {
        filtered = filtered.filter(task => task.status === statusFilter);
      }
      if (projectFilter && projectFilter !== 'all') {
        filtered = filtered.filter(task => task.project_id === projectFilter);
      }
      return filtered;
    }

    let query = supabase
      .from('tasks')
      .select(`
        *,
        project:projects(name),
        assignee:profiles(full_name)
      `);
    
    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%`);
    }
    
    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }
    
    if (projectFilter && projectFilter !== 'all') {
      query = query.eq('project_id', projectFilter);
    }
    
    const { data, error } = await query
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createTask(task: any) {
    if (!isSupabaseConfigured) {
      const newTask = {
        id: Date.now().toString(),
        ...task,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        project: { name: 'Mock Project' },
        assignee: { full_name: 'Mock Assignee' }
      };
      mockTasks.unshift(newTask);
      return newTask;
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select(`
        *,
        project:projects(name),
        assignee:profiles(full_name)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateTask(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const taskIndex = mockTasks.findIndex(t => t.id === id);
      if (taskIndex !== -1) {
        mockTasks[taskIndex] = { ...mockTasks[taskIndex], ...updates, updated_at: new Date().toISOString() };
        return mockTasks[taskIndex];
      }
      throw new Error('Task not found');
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        project:projects(name),
        assignee:profiles(full_name)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteTask(id: string) {
    if (!isSupabaseConfigured) {
      const taskIndex = mockTasks.findIndex(t => t.id === id);
      if (taskIndex !== -1) {
        mockTasks.splice(taskIndex, 1);
        return true;
      }
      throw new Error('Task not found');
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // Reviews
  async getReviews(searchQuery?: string) {
    if (!isSupabaseConfigured) {
      let filtered = mockReviews;
      if (searchQuery) {
        filtered = mockReviews.filter(review =>
          review.client?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          review.project?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          review.content?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      return filtered;
    }

    let query = supabase
      .from('reviews')
      .select(`
        *,
        client:clients(name),
        project:projects(name)
      `);
    
    if (searchQuery) {
      query = query.or(`content.ilike.%${searchQuery}%`);
    }
    
    const { data, error } = await query
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async createReview(review: any) {
    if (!isSupabaseConfigured) {
      const newReview = {
        id: Date.now().toString(),
        ...review,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        client: { name: 'Mock Client' },
        project: { name: 'Mock Project' }
      };
      mockReviews.unshift(newReview);
      return newReview;
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert(review)
      .select(`
        *,
        client:clients(name),
        project:projects(name)
      `)
      .single();
    
    if (error) throw error;
    return data;
  },

  // Activities
  async getActivities() {
    if (!isSupabaseConfigured) {
      // Фильтруем удаленные уведомления
      return mockActivities.filter(activity => 
        localStorage.getItem(`notification_${activity.id}`) !== 'deleted'
      );
    }

    const { data, error } = await supabase
      .from('activities')
      .select(`
        *,
        user:profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (error) throw error;
    
    // Фильтруем удаленные уведомления
    return (data || []).filter(activity => 
      localStorage.getItem(`notification_${activity.id}`) !== 'deleted'
    );
  },

  async createActivity(activity: any) {
    if (!isSupabaseConfigured) {
      const newActivity = {
        id: Date.now().toString(),
        ...activity,
        created_at: new Date().toISOString(),
        user: { full_name: 'Mock User' }
      };
      mockActivities.unshift(newActivity);
      return newActivity;
    }

    const { data, error } = await supabase
      .from('activities')
      .insert(activity)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getClientActivities(clientId: string) {
    if (!isSupabaseConfigured) {
      return mockActivities.filter(a => a.entity_type === 'client' && a.entity_id === clientId);
    }

    const { data, error } = await supabase
      .from('activities')
      .select(`*, user:profiles(full_name)`) 
      .eq('entity_type', 'client')
      .eq('entity_id', clientId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  // Payments
  async getPayments(projectId?: string) {
    if (!isSupabaseConfigured) {
      let filtered = mockPayments;
      if (projectId) {
        filtered = mockPayments.filter(payment => payment.project_id === projectId);
      }
      return filtered.map(payment => ({
        ...payment,
        transaction_type: payment.transaction_type || 'income',
        currency: payment.currency || 'RUB',
        project: mockProjects.find(p => p.id === payment.project_id)
      }));
    }

    let query = supabase
      .from('payments')
      .select(`
        *,
        project:projects(name)
      `);

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createPayment(payment: any) {
    if (!isSupabaseConfigured) {
      const newPayment = {
        id: Date.now().toString(),
        ...payment,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      mockPayments.unshift(newPayment);
      return newPayment;
    }

    const { data, error } = await supabase
      .from('payments')
      .insert(payment)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updatePayment(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const paymentIndex = mockPayments.findIndex(p => p.id === id);
      if (paymentIndex !== -1) {
        mockPayments[paymentIndex] = { ...mockPayments[paymentIndex], ...updates, updated_at: new Date().toISOString() };
        return mockPayments[paymentIndex];
      }
      throw new Error('Payment not found');
    }

    const { data, error } = await supabase
      .from('payments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deletePayment(id: string) {
    if (!isSupabaseConfigured) {
      const paymentIndex = mockPayments.findIndex(p => p.id === id);
      if (paymentIndex !== -1) {
        mockPayments.splice(paymentIndex, 1);
        return true;
      }
      throw new Error('Payment not found');
    }

    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // Withdrawals
  async getWithdrawals() {
    if (!isSupabaseConfigured) {
      return [];
    }

    const { data, error } = await supabase
      .from('withdrawals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createWithdrawal(withdrawal: any) {
    if (!isSupabaseConfigured) {
      return { id: Date.now().toString(), ...withdrawal, created_at: new Date().toISOString() };
    }

    const { data, error } = await supabase
      .from('withdrawals')
      .insert(withdrawal)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateWithdrawal(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      return { id, ...updates };
    }

    const { data, error } = await supabase
      .from('withdrawals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Currencies
  async getCurrencies() {
    if (!isSupabaseConfigured) {
      return [
        { id: '1', code: 'RUB', name: 'Российский рубль', symbol: '₽', exchange_rate: 1.0, is_default: true },
        { id: '2', code: 'USD', name: 'Доллар США', symbol: '$', exchange_rate: 90.0, is_default: false },
        { id: '3', code: 'EUR', name: 'Евро', symbol: '€', exchange_rate: 100.0, is_default: false },
        { id: '4', code: 'UAH', name: 'Украинская гривна', symbol: '₴', exchange_rate: 2.5, is_default: false }
      ];
    }

    const { data, error } = await supabase
      .from('currencies')
      .select('*')
      .order('code');

    if (error) throw error;
    return data;
  },

  async updateCurrency(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      return { id, ...updates };
    }

    const { data, error } = await supabase
      .from('currencies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getDefaultCurrency() {
    if (!isSupabaseConfigured) {
      return { id: '1', code: 'RUB', name: 'Российский рубль', symbol: '₽', exchange_rate: 1.0, is_default: true };
    }

    const { data, error } = await supabase
      .from('currencies')
      .select('*')
      .eq('is_default', true)
      .maybeSingle();

    if (error) throw error;
    return data || { code: 'RUB', symbol: '₽', exchange_rate: 1.0 };
  },

  async setDefaultCurrency(currencyId: string) {
    if (!isSupabaseConfigured) {
      return true;
    }

    await supabase.from('currencies').update({ is_default: false }).neq('id', currencyId);

    const { error } = await supabase
      .from('currencies')
      .update({ is_default: true })
      .eq('id', currencyId);

    if (error) throw error;
    return true;
  },

  // Dashboard stats
  async getDashboardStats() {
    if (!isSupabaseConfigured) {
      const totalPayments = mockPayments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);
      
      return {
        activeClients: mockClients.filter(c => c.status === 'active').length,
        activeProjects: mockProjects.filter(p => p.status === 'in_progress').length,
        completedTasks: mockTasks.filter(t => t.completed).length,
        totalRevenue: totalPayments
      };
    }

    const [clientsResult, projectsResult, tasksResult, paymentsResult] = await Promise.all([
      supabase.from('clients').select('id, status'),
      supabase.from('projects').select('id, status, budget'),
      supabase.from('tasks').select('id, completed'),
      supabase.from('payments').select('id, amount, status')
    ]);

    const clients = clientsResult.data || [];
    const projects = projectsResult.data || [];
    const tasks = tasksResult.data || [];
    const payments = paymentsResult.data || [];

    const activeClients = clients.filter(c => c.status === 'active').length;
    const activeProjects = projects.filter(p => p.status === 'in_progress').length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalRevenue = payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      activeClients,
      activeProjects,
      completedTasks,
      totalRevenue
    };
  }
  ,

  // Leads
  async getLeads(searchQuery?: string, stageFilter?: string, sourceFilter?: string, managerId?: string) {
    if (!isSupabaseConfigured) {
      let leads = [...mockLeads];
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        leads = leads.filter(l =>
          (l.name || '').toLowerCase().includes(q) ||
          (l.company || '').toLowerCase().includes(q) ||
          (l.phone || '').toLowerCase().includes(q) ||
          (l.email || '').toLowerCase().includes(q) ||
          (l.telegram || '').toLowerCase().includes(q)
        );
      }
      if (stageFilter && stageFilter !== 'all') leads = leads.filter(l => l.stage === stageFilter);
      if (sourceFilter && sourceFilter !== 'all') leads = leads.filter(l => l.source === sourceFilter);
      if (managerId) leads = leads.filter(l => l.manager_id === managerId);
      return leads;
    }
    // If Supabase is configured, try to read from 'leads' table
    let query = supabase.from('leads').select('*');
    if (managerId) query = query.eq('manager_id', managerId);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async createLead(lead: any) {
    if (!isSupabaseConfigured) {
      const newLead = { id: Date.now().toString(), ...lead, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      mockLeads.unshift(newLead);
      return newLead;
    }
    const { data, error } = await supabase.from('leads').insert(lead).select().single();
    if (error) throw error;
    return data;
  },

  async updateLead(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const idx = mockLeads.findIndex(l => l.id === id);
      if (idx !== -1) {
        mockLeads[idx] = { ...mockLeads[idx], ...updates, updated_at: new Date().toISOString() };
        return mockLeads[idx];
      }
      throw new Error('Lead not found');
    }
    const { data, error } = await supabase.from('leads').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteLead(id: string) {
    if (!isSupabaseConfigured) {
      const idx = mockLeads.findIndex(l => l.id === id);
      if (idx !== -1) {
        mockLeads.splice(idx, 1);
        return true;
      }
      throw new Error('Lead not found');
    }
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  // Deals (Pipeline)
  async getDeals(managerId?: string) {
    if (!isSupabaseConfigured) {
      let deals = [...mockDeals];
      if (managerId) deals = deals.filter(d => d.manager_id === managerId);
      return deals;
    }
    let query = supabase.from('deals').select('*');
    if (managerId) query = query.eq('manager_id', managerId);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async createDeal(deal: any) {
    if (!isSupabaseConfigured) {
      const newDeal = { id: Date.now().toString(), ...deal, updated_at: new Date().toISOString() };
      mockDeals.unshift(newDeal);
      return newDeal;
    }
    const { data, error } = await supabase.from('deals').insert(deal).select().single();
    if (error) throw error;
    return data;
  },

  async updateDeal(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const idx = mockDeals.findIndex(d => d.id === id);
      if (idx !== -1) {
        mockDeals[idx] = { ...mockDeals[idx], ...updates, updated_at: new Date().toISOString() };
        return mockDeals[idx];
      }
      throw new Error('Deal not found');
    }
    const { data, error } = await supabase.from('deals').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async updateDealStage(id: string, stage: string) {
    return this.updateDeal(id, { stage });
  },

  // Documents / Proposals
  async getDocuments(statusFilter?: string, managerId?: string) {
    if (!isSupabaseConfigured) {
      let docs = [...mockDocuments];
      if (statusFilter && statusFilter !== 'all') docs = docs.filter(d => d.status === statusFilter);
      // optional: filter by manager via linked deal/ownership in real schema
      return docs;
    }
    let query = supabase
      .from('documents')
      .select(`*, client:clients(name), deal:deals(client_name)`)
      .order('created_at', { ascending: false });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    // manager filtering could be implemented via deals.manager_id relation
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async createDocument(doc: any) {
    if (!isSupabaseConfigured) {
      const newDoc = { id: Date.now().toString(), ...doc, created_at: new Date().toISOString() };
      mockDocuments.unshift(newDoc);
      return newDoc;
    }
    const { data, error } = await supabase.from('documents').insert(doc).select().single();
    if (error) throw error;
    return data;
  },

  async updateDocument(id: string, updates: any) {
    if (!isSupabaseConfigured) {
      const idx = mockDocuments.findIndex(d => d.id === id);
      if (idx !== -1) {
        mockDocuments[idx] = { ...mockDocuments[idx], ...updates };
        return mockDocuments[idx];
      }
      throw new Error('Document not found');
    }
    const { data, error } = await supabase.from('documents').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteDocument(id: string) {
    if (!isSupabaseConfigured) {
      const idx = mockDocuments.findIndex(d => d.id === id);
      if (idx !== -1) { mockDocuments.splice(idx, 1); return true; }
      throw new Error('Document not found');
    }
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  // Admin RPCs (only work when Supabase is configured)
  async adminListProfiles() {
    if (!isSupabaseConfigured) {
      // Minimal mock: return a single manager profile
      return [
        {
          id: '1',
          user_id: '1',
          full_name: 'Анна Менеджерова',
          email: 'anna@company.ru',
          role: 'manager',
          created_at: new Date().toISOString(),
        },
      ];
    }
    const { data, error } = await supabase.rpc('admin_list_profiles');
    if (error) throw error;
    return data || [];
  },

  async adminUpdateUserRole(profileId: string, newRole: 'admin' | 'manager') {
    if (!isSupabaseConfigured) {
      // Update mock item in place
      return {
        id: profileId,
        role: newRole,
      };
    }
    const { data, error } = await supabase.rpc('admin_update_user_role', {
      target_profile_id: profileId,
      new_role: newRole,
    });
    if (error) throw error;
    return data;
  }
};