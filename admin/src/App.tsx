import { useState } from 'react';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { useAdminAuth } from './context/adminAuthCore';
import { AdminDataProvider } from './context/AdminDataContext';
import { AdminThemeProvider } from './context/AdminThemeContext';
import { useAdminTheme } from './context/adminThemeCore';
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
  const { config, activeTheme, activeBackgroundUrl } = useAdminTheme();
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');

  const stageStyle = {
    '--adm-glass-blur': `${config.glassBlur}px`,
  } as React.CSSProperties;

  return (
    <div
      className="adm-viewport"
      data-theme={activeTheme.mode}
      data-admin-theme={activeTheme.id}
      style={stageStyle}
    >
      {/* Full-bleed Theme Wallpaper Layer (visible across Auth & Console) */}
      <div className="adm-wallpaper-layer" aria-hidden="true">
        {activeBackgroundUrl ? (
          <>
            <div
              className="adm-wallpaper-img"
              style={{ backgroundImage: `url(${activeBackgroundUrl})` }}
            />
            <div
              className="adm-wallpaper-scrim"
              style={{ opacity: config.overlayOpacity }}
            />
          </>
        ) : (
          <div className="adm-backdrop-orbs">
            <div className="adm-orb adm-orb--primary" />
            <div className="adm-orb adm-orb--secondary" />
            <div className="adm-orb adm-orb--tertiary" />
          </div>
        )}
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
