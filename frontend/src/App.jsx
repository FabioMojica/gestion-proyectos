import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/auth/login/LoginPage';
import Dashboard from './pages/dashboard/DashboardPage';
import { AuthProvider } from './contexts/AuthProvider';
import { useAuth } from './contexts/AuthProvider';
import ProjectsPage from './pages/projects/ProjectsPage';
import StrategicPlanningDashboardPage from './pages/planification/StrategicPlanningDashboardPage';
import OperationalPlanningDashboardPage from './pages/planification/Operational/OperationalPlanningDashboardPage';
import { Box, CircularProgress } from '@mui/material';
import Header from './generalcomponents/header/Header';
import ProjectDetailsPage from './pages/projects/ProjectDetailsPage';
import CreateNewProjectPage from './pages/projects/CreateNewProjectPage';
import UsersPage from './pages/users/UsersPage';
import CreateNewUserPage from './pages/users/CreateNewUserPage';
import UserDetailsPage from './pages/users/UserDetailsPage';
import { ToastProvider } from './contexts/ToastContext';
import NotFoundPage from './pages/NotFoundPage';

const PrivateRoute = ({ element }) => {
  const { isAuthenticated, loading } = useAuth();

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
        <Route path="/planificacion/estrategica" element={<PrivateRoute element={<StrategicPlanningDashboardPage />} />} />
        <Route path="/planificacion/operativa/:id?" element={<PrivateRoute element={<OperationalPlanningDashboardPage />} />} />
        <Route path="/proyectos" element={<PrivateRoute element={<ProjectsPage />} />} />
        <Route path="/proyectos/:id" element={<PrivateRoute element={<ProjectDetailsPage />} />} />
        <Route path="/proyectos/nuevoProyecto" element={<PrivateRoute element={<CreateNewProjectPage />} />} />
        <Route path="/usuarios" element={<PrivateRoute element={<UsersPage />} />} />
        <Route path="/usuarios/nuevoUsuario" element={<PrivateRoute element={<CreateNewUserPage />} />} />
        <Route path="/usuario/:email" element={<UserDetailsPage />} />
      
        {/* 👇 Ruta para manejar páginas no encontradas */}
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
