import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PenjokiDashboard from './pages/PenjokiDashboard';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import JobsPage from './pages/JobsPage';
import ProposalsPage from './pages/ProposalsPage';
import MessagesPage from './pages/MessagesPage';
import WalletPage from './pages/WalletPage';
import PortfolioPage from './pages/PortfolioPage';
import PublicPortfolioPage from './pages/PublicPortfolioPage';
import ReviewsPage from './pages/ReviewsPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import PostJobPage from './pages/PostJobPage';
import JobAlertsPage from './pages/JobAlertsPage';
import PaymentPage from './pages/PaymentPage';
import JobProgressPage from './pages/JobProgressPage';
import RevisionsPage from './pages/RevisionsPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return null;

  if (user.role === 'penjoki') return <PenjokiDashboard />;
  if (user.role === 'pencari_jasa') return <ClientDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <PenjokiDashboard />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

      {/* Public Portfolio - accessible without login */}
      <Route path="/portfolio/:username" element={<PublicPortfolioPage />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/proposals" element={<ProposalsPage />} />
        <Route path="/job-alerts" element={<JobAlertsPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/progress" element={<JobProgressPage />} />
        <Route path="/revisions" element={<RevisionsPage />} />
        <Route path="/post-job" element={<PostJobPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/earnings" element={<Navigate to="/wallet" replace />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/admin/users" element={<AdminDashboard />} />
        <Route path="/admin/jobs" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
