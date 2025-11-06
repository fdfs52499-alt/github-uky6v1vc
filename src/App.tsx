import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Projects from './components/Projects';
import Tasks from './components/Tasks';
import Reviews from './components/Reviews';
import Payments from './components/Payments';
import Finance from './components/Finance';
// Currency page removed (single EUR mode)
import Pipeline from './components/Pipeline';
import Documents from './components/Documents';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import AuthForm from './components/Auth/AuthForm';
import { useAuth } from './hooks/useAuth';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const { user, userRole, loading } = useAuth();

  const handleGlobalSearch = (query: string) => {
    setGlobalSearchQuery(query);
  };

  useEffect(() => {
    // Listen for navigation events
    const handleNavigateToTasks = () => {
      setActiveSection('tasks');
    };
    const handleNavigateToPayments = () => {
      setActiveSection('payments');
    };
    
    window.addEventListener('navigateToTasks', handleNavigateToTasks);
    window.addEventListener('navigateToPayments', handleNavigateToPayments);
    return () => {
      window.removeEventListener('navigateToTasks', handleNavigateToTasks);
      window.removeEventListener('navigateToPayments', handleNavigateToPayments);
    };
  }, []);

  // Redirect managers away from restricted pages (avoid setState in render)
  useEffect(() => {
    if (userRole === 'manager' && ['finance', 'currency', 'reviews'].includes(activeSection)) {
      setActiveSection('dashboard');
    }
  }, [userRole, activeSection]);

  useEffect(() => {
    // Clear search after 10 seconds of inactivity
    const timer = setTimeout(() => setGlobalSearchQuery(''), 10000);
    return () => clearTimeout(timer);
  }, [globalSearchQuery]);
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  const renderContent = () => {
    // If restricted, show safe fallback
    if (userRole === 'manager' && ['finance', 'currency', 'reviews'].includes(activeSection)) {
      return <Dashboard setActiveSection={setActiveSection} />;
    }

    switch (activeSection) {
      case 'dashboard':
        return <Dashboard setActiveSection={setActiveSection} />;
      case 'clients':
        return <Clients searchQuery={globalSearchQuery} />;
      case 'projects':
        return <Projects searchQuery={globalSearchQuery} />;
      case 'tasks':
        return <Tasks searchQuery={globalSearchQuery} />;
      case 'payments':
        return <Payments searchQuery={globalSearchQuery} />;
      case 'pipeline':
        return <Pipeline />;
      case 'documents':
        return <Documents />;
      case 'analytics':
        return userRole === 'admin' ? <Analytics /> : <Dashboard setActiveSection={setActiveSection} />;
      case 'settings':
        return userRole === 'admin' ? <Settings /> : <Dashboard setActiveSection={setActiveSection} />;
      case 'finance':
        return userRole === 'admin' ? <Finance /> : <Dashboard setActiveSection={setActiveSection} />;
      // currency page removed
      case 'reviews':
        return userRole === 'admin' ? <Reviews searchQuery={globalSearchQuery} /> : <Dashboard setActiveSection={setActiveSection} />;
      default:
        return <Dashboard setActiveSection={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
        onSearch={handleGlobalSearch}
      />
      <Sidebar
        isOpen={sidebarOpen}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        userRole={userRole}
      />
      <main className={`pt-16 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'} ml-0`}>
        <div className="p-4 lg:p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;