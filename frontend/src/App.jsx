import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage/LoginPage.jsx';
import Dashboard from './pages/DashboardPage/DashboardPage.jsx';
import { AuthProvider } from './contexts/AuthProvider';
import { useAuth } from './contexts/AuthProvider';
import StrategicPlanningDashboardPage from './pages/StrategicPlanning/StrategicPlanningDashboardPage';
import OperationalPlanningDashboardPage from './pages/OperationalPlanning/OperationalPlanningDashboardPage';
import { Box, CircularProgress, CssBaseline } from '@mui/material';
import Header from './components/header/Header';

import ProjectsPage from './pages/Projects/ProjectsPage';
import ProjectDetailsPage from './pages/Projects/ProjectDetailsPage';
import CreateNewProjectPage from './pages/Projects/CreateNewProjectPage';

import UsersPage from './pages/Users/UsersPage';
import UserDetailsPage from './pages/Users/UserDetailsPage';
import CreateNewUserPage from './pages/Users/CreateNewUserPage';

import { ToastProvider } from './contexts/ToastContext';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage.jsx';
import ApisDashboardPage from './pages/DashboardApis/ApisDashboardPage.jsx';

import { ReportProvider } from './contexts/ReportContext';

const PrivateRoute = ({ element, allowedRoles = [] }) => {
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

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <NotFoundPage />; 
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
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} allowedRoles={['admin', 'coordinator']}/>} />
        <Route path="/planificacion/estrategica/:year?" element={<PrivateRoute element={<StrategicPlanningDashboardPage />} />} />
        <Route path="/planificacion/operativa/:id?" element={<PrivateRoute element={<OperationalPlanningDashboardPage />} />} />
        <Route path="/proyectos" element={<PrivateRoute element={<ProjectsPage />} allowedRoles={['admin', 'coordinator']} />} />
        <Route path="/proyectos/:id" element={<PrivateRoute element={<ProjectDetailsPage />} />} />
        <Route path="/proyectos/nuevoProyecto" element={<PrivateRoute element={<CreateNewProjectPage />} allowedRoles={['admin']} />} />
        <Route path="/usuarios" element={<PrivateRoute element={<UsersPage />} allowedRoles={['admin']}/>} />
        <Route path="/usuarios/nuevoUsuario" element={<PrivateRoute element={<CreateNewUserPage />} allowedRoles={['admin']}/>} />
        <Route path="/usuario/:email" element={<PrivateRoute element={<UserDetailsPage />} allowedRoles={['admin', 'coordinator']}/>} />

        <Route path="/apis/dashboard/" element={<ApisDashboardPage />} />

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
          <ReportProvider>
            <CssBaseline />
            <AppContent />
          </ReportProvider>
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;

