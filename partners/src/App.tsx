import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PartnerProvider } from './context/PartnerContext';
import { PartnerDashboardPage } from './pages/PartnerDashboardPage';
import { PartnerLoginPage } from './pages/PartnerLoginPage';
import { PartnerRegisterPage } from './pages/PartnerRegisterPage';
import './styles/partners.css';

export default function App() {
  return (
    <PartnerProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PartnerDashboardPage />} />
          <Route path="/login" element={<PartnerLoginPage />} />
          <Route path="/register" element={<PartnerRegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PartnerProvider>
  );
}
