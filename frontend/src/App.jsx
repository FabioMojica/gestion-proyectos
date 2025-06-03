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
import ProjectDetailsPage from './pages/proyects/ProjectDetailsPage';
import CreateNewProjectPage from './pages/proyects/CreateNewProjectPage';
import ProjectCoordinatorsPage from './pages/coordinators/ProjectCoordinatorsPage';
import CreateNewProjectCoordinatorPage from './pages/coordinators/CreateNewProjectCoordinatorPage';
import CoordinatorDetailsPage from './pages/coordinators/CoordinatorDetailsPage';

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
        <Route path="/proyects/register" element={<PrivateRoute element={<RegisterProyectPage />} />} />
        <Route path="/planificacion/estrategica" element={<PrivateRoute element={<StrategicPlanningDashboardPage />} />} />
        <Route path="/planificacion/operativa" element={<PrivateRoute element={<OperationalPlanningDashboardPage />} />} />
        <Route path="/proyectos" element={<PrivateRoute element={<ProyectsPage />} />} />
        <Route path="/proyectos/:nombreProyecto" element={<PrivateRoute element={<ProjectDetailsPage />} />} />
        <Route path="/proyectos/nuevoProyecto" element={<PrivateRoute element={<CreateNewProjectPage />} />} />
        <Route path="/coordinadores" element={<PrivateRoute element={<ProjectCoordinatorsPage />} />} />
        <Route path="/coordinadores/nuevoCoordinador" element={<PrivateRoute element={<CreateNewProjectCoordinatorPage />} />} />
        <Route path="/coordinadores/:email" element={<CoordinatorDetailsPage />} />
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
