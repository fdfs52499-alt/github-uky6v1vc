import React from 'react';
import { BarChart3, Users, FolderOpen, CheckSquare, Star, Home, CreditCard, Wallet, Coins } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  activeSection: string;
  setActiveSection: (section: string) => void;
  userRole?: 'admin' | 'manager' | null;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, activeSection, setActiveSection, userRole }) => {
  const allMenuItems = [
    { id: 'dashboard', label: 'Дашборд', icon: Home, roles: ['admin', 'manager'] },
    { id: 'clients', label: 'Клиенты', icon: Users, roles: ['admin', 'manager'] },
    { id: 'projects', label: 'Проекты', icon: FolderOpen, roles: ['admin', 'manager'] },
    { id: 'tasks', label: 'Задачи', icon: CheckSquare, roles: ['admin', 'manager'] },
    { id: 'payments', label: 'Платежи', icon: CreditCard, roles: ['admin', 'manager'] },
    { id: 'pipeline', label: 'Воронка', icon: BarChart3, roles: ['admin', 'manager'] },
    { id: 'documents', label: 'Документы', icon: Star, roles: ['admin', 'manager'] },
    { id: 'finance', label: 'Финансы', icon: Wallet, roles: ['admin'] },
    { id: 'analytics', label: 'Аналитика', icon: BarChart3, roles: ['admin'] },
    { id: 'settings', label: 'Настройки', icon: Star, roles: ['admin'] },
  ];

  // Filter menu items based on user role
  const menuItems = allMenuItems.filter(item =>
    !userRole || item.roles.includes(userRole)
  );

  return (
    <aside className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white/80 backdrop-blur-md border-r border-gray-200/50 transition-all duration-300 z-40 ${isOpen ? 'w-64' : 'w-16'} ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="p-4">
        <div className="flex items-center gap-3 mb-8">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          {isOpen && (
            <div>
              <h1 className="text-lg font-bold text-gray-900">Ratevo CRM</h1>
              <p className="text-xs text-gray-500">Управление бизнесом</p>
            </div>
          )}
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {isOpen && <span className="font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;