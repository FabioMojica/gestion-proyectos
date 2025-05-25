import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/auth/login/LoginPage';
import Dashboard from './pages/dashboard/DashboardPage';
import { AuthProvider } from './contexts/AuthProvider';
import { useAuth } from './contexts/AuthProvider';
import ProyectsPage from './pages/proyects/ProyectsPage';
import RegisterProyectPage from './pages/proyects/registerProyect/RegisterProyectPage';
import StrategicPlanningDashboardPage from './pages/planification/StrategicPlanningDashboardPage';
import OperationalPlanningDashboardPage from './pages/planification/Operational/OperationalPlanningDashboardPage';
import { Box } from '@mui/material';
import Header from './generalcomponents/header/Header';
// Cambio

const PrivateRoute = ({ element }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null; 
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
      {!hideHeader && <Box sx={{ height: '64px' }} />} {/* espacio para el Header */}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />} />
        <Route path="/proyects" element={<PrivateRoute element={<ProyectsPage />} />} />
        <Route path="/proyects/register" element={<PrivateRoute element={<RegisterProyectPage />} />} />
        <Route path="/planificacion/estrategica" element={<PrivateRoute element={<StrategicPlanningDashboardPage />} />} />
        <Route path="/planificacion/operativa" element={<PrivateRoute element={<OperationalPlanningDashboardPage />} />} />
      </Routes>
    </>
  );
}

function App() {
  return (  
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
