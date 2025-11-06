export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          email: string;
          role: 'admin' | 'manager' | 'employee';
          avatar_url: string | null;
          company: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          email: string;
          role?: 'admin' | 'manager' | 'employee';
          avatar_url?: string | null;
          company?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          email?: string;
          role?: 'admin' | 'manager' | 'employee';
          avatar_url?: string | null;
          company?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          name: string;
          contact_person: string;
          email: string;
          phone: string | null;
          city: string | null;
          address: string | null;
          status: 'active' | 'potential' | 'inactive';
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          contact_person: string;
          email: string;
          phone?: string | null;
          city?: string | null;
          address?: string | null;
          status?: 'active' | 'potential' | 'inactive';
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          contact_person?: string;
          email?: string;
          phone?: string | null;
          city?: string | null;
          address?: string | null;
          status?: 'active' | 'potential' | 'inactive';
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          client_id: string;
          manager_id: string | null;
          budget: number | null;
          status: 'planning' | 'in_progress' | 'testing' | 'completed' | 'cancelled';
          progress: number;
          start_date: string | null;
          deadline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          client_id: string;
          manager_id?: string | null;
          budget?: number | null;
          status?: 'planning' | 'in_progress' | 'testing' | 'completed' | 'cancelled';
          progress?: number;
          start_date?: string | null;
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          client_id?: string;
          manager_id?: string | null;
          budget?: number | null;
          status?: 'planning' | 'in_progress' | 'testing' | 'completed' | 'cancelled';
          progress?: number;
          start_date?: string | null;
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          project_id: string;
          assignee_id: string | null;
          priority: 'low' | 'medium' | 'high';
          status: 'pending' | 'in_progress' | 'completed';
          due_date: string | null;
          completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          project_id: string;
          assignee_id?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'in_progress' | 'completed';
          due_date?: string | null;
          completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          project_id?: string;
          assignee_id?: string | null;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'in_progress' | 'completed';
          due_date?: string | null;
          completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          client_id: string;
          project_id: string;
          rating: number;
          title: string | null;
          content: string;
          status: 'pending' | 'published' | 'hidden';
          helpful_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          project_id: string;
          rating: number;
          title?: string | null;
          content: string;
          status?: 'pending' | 'published' | 'hidden';
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          project_id?: string;
          rating?: number;
          title?: string | null;
          content?: string;
          status?: 'pending' | 'published' | 'hidden';
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      activities: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          description?: string | null;
          created_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          project_id: string;
          amount: number;
          payment_method: 'card' | 'cash' | 'bank_transfer' | 'crypto';
          payment_date: string;
          status: 'pending' | 'completed' | 'failed' | 'cancelled';
          description: string | null;
          invoice_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          amount: number;
          payment_method?: 'card' | 'cash' | 'bank_transfer' | 'crypto';
          payment_date?: string;
          status?: 'pending' | 'completed' | 'failed' | 'cancelled';
          description?: string | null;
          invoice_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          amount?: number;
          payment_method?: 'card' | 'cash' | 'bank_transfer' | 'crypto';
          payment_date?: string;
          status?: 'pending' | 'completed' | 'failed' | 'cancelled';
          description?: string | null;
          invoice_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}