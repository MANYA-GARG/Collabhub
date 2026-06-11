import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import useAuthStore from './store/authStore';
import BoardPage from './pages/BoardPage';
import WorkspaceSettingsPage from './pages/WorkspaceSettingsPage';
import JoinWorkspacePage from './pages/JoinWorkspacePage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  const { getMe, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) getMe();
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155'
          }
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/board/:projectId" element={
  <ProtectedRoute>
    <BoardPage />
  </ProtectedRoute>
} />
<Route path="/workspace/:workspaceId/settings" element={
  <ProtectedRoute>
    <WorkspaceSettingsPage />
  </ProtectedRoute>
} />
<Route path="/invite/:inviteToken" element={
  <ProtectedRoute>
    <JoinWorkspacePage />
  </ProtectedRoute>
} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;