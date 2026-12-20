import { useState } from 'react';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { useAdminAuth } from './context/adminAuthCore';
import { AdminDataProvider } from './context/AdminDataContext';
import { AdminThemeProvider } from './context/AdminThemeContext';
import { AdminLayout } from './components/AdminLayout';
import type { AdminSection } from './data/mockAdminData';
import { AdminAuthPage } from './pages/AdminAuthPage';
import { DashboardView } from './pages/DashboardView';
import { FleetView } from './pages/FleetView';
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

  return (
    <div className="adm-viewport">
      {/* Full-screen Theme Wallpaper Layer (visible across Auth & Console) */}
      <div className="adm-wallpaper-layer" aria-hidden="true">
        <div className="adm-wallpaper-img" />
        <div className="adm-wallpaper-scrim" />
      </div>

      {!session ? (
        <AdminAuthPage />
      ) : (
        <AdminDataProvider>
          <AdminLayout activeSection={activeSection} onSelectSection={setActiveSection}>
            {activeSection === 'dashboard' && <DashboardView onNavigate={setActiveSection} />}
            {activeSection === 'fleet' && <FleetView onNavigate={setActiveSection} />}
            {activeSection === 'data' && <DataSalesView />}
            {activeSection === 'orders' && <OrdersView />}
            {activeSection === 'partners' && <PartnersView />}
            {activeSection === 'tasks' && <TasksView />}
            {activeSection === 'messages' && <MessagesView />}
            {activeSection === 'updates' && <UpdatesView />}
          </AdminLayout>
        </AdminDataProvider>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AdminThemeProvider>
      <AdminAuthProvider>
        <AdminRoot />
      </AdminAuthProvider>
    </AdminThemeProvider>
  );
}
