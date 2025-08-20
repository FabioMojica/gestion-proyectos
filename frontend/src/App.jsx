import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/DashboardPage';
import { AuthProvider } from './contexts/AuthProvider';
import { useAuth } from './contexts/AuthProvider';
import StrategicPlanningDashboardPage from './pages/StrategicPlanning/StrategicPlanningDashboardPage';
import OperationalPlanningDashboardPage from './pages/OperationalPlanning/OperationalPlanningDashboardPage';
import { Box, CircularProgress } from '@mui/material';
import Header from './components/header/Header';

import ProjectsPage from './pages/Projects/ProjectsPage';
import ProjectDetailsPage from './pages/Projects/ProjectDetailsPage';
import CreateNewProjectPage from './pages/Projects/CreateNewProjectPage';

import UsersPage from './pages/Users/UsersPage';
import UserDetailsPage from './pages/Users/UserDetailsPage';
import CreateNewUserPage from './pages/Users/CreateNewUserPage';

import { ToastProvider } from './contexts/ToastContext';
import NotFoundPage from './pages/NotFoundPage';
import GithubRepoList from './pages/APIs/ApisPage';
import ApisPage from './pages/APIs/ApisPage';

const PrivateRoute = ({ element, requiredPermission }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  return element;
};

function AppContent() {
  const location = useLocation();
  const hideHeader = location.pathname === '/';

  return (
    <>
      {!hideHeader && <Header />}
      {!hideHeader && <Box sx={{ height: '64px' }} />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />} />
        <Route path="/planificacion/estrategica/:year?" element={<PrivateRoute element={<StrategicPlanningDashboardPage />} />} />
        <Route path="/planificacion/operativa/:id?" element={<PrivateRoute element={<OperationalPlanningDashboardPage />} />} />
        <Route path="/proyectos" element={<PrivateRoute element={<ProjectsPage />} />} />
        <Route path="/proyectos/:id" element={<PrivateRoute element={<ProjectDetailsPage />} />} />
        <Route path="/proyectos/nuevoProyecto" element={<PrivateRoute element={<CreateNewProjectPage />} />} />
        <Route path="/usuarios" element={<PrivateRoute element={<UsersPage />} />} />
        <Route path="/usuarios/nuevoUsuario" element={<PrivateRoute element={<CreateNewUserPage />} />} />
        <Route path="/usuario/:email" element={<UserDetailsPage />} />

        <Route path="/apis" element={<ApisPage />} />
   
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    
    </>
  );
}

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
