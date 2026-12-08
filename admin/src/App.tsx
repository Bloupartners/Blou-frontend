import { useState } from 'react';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { useAdminAuth } from './context/adminAuthCore';
import { AdminDataProvider } from './context/AdminDataContext';
import { AdminLayout } from './components/AdminLayout';
import type { AdminSection } from './data/mockAdminData';
import { AdminAuthPage } from './pages/AdminAuthPage';
import { DashboardView } from './pages/DashboardView';
import { OrdersView } from './pages/OrdersView';
import { PartnersView } from './pages/PartnersView';
import { DataSalesView } from './pages/DataSalesView';
import { TasksView } from './pages/TasksView';
import { MessagesView } from './pages/MessagesView';
import { UpdatesView } from './pages/UpdatesView';
import './styles/adminGlass.css';

function AdminRoot() {
  const { session } = useAdminAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');

  if (!session) {
    return <AdminAuthPage />;
  }

  return (
    <AdminDataProvider>
      <AdminLayout activeSection={activeSection} onSelectSection={setActiveSection}>
        {activeSection === 'dashboard' && <DashboardView onNavigate={setActiveSection} />}
        {activeSection === 'orders' && <OrdersView />}
        {activeSection === 'partners' && <PartnersView />}
        {activeSection === 'data' && <DataSalesView />}
        {activeSection === 'tasks' && <TasksView />}
        {activeSection === 'messages' && <MessagesView />}
        {activeSection === 'updates' && <UpdatesView />}
      </AdminLayout>
    </AdminDataProvider>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AdminRoot />
    </AdminAuthProvider>
  );
}
