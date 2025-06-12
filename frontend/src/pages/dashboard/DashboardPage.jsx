import { Box, Typography, Grid, Card, CardContent } from "@mui/material";
import { useAuth } from "../../contexts/AuthProvider";
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import logoBackground from '../../assets/logoLabTecnoSocial.png';

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const quickActions = isAdmin
    ? [
        {
          title: "Gestionar Usuarios",
          icon: <PeopleIcon fontSize="large" />,
          description: "Crear, editar o eliminar usuarios del sistema",
        },
        {
          title: "Ver Todos los Proyectos",
          icon: <AssignmentIcon fontSize="large" />,
          description: "Acceder y administrar todos los proyectos registrados",
        },
        {
          title: "Herramientas de Admin",
          icon: <DashboardCustomizeIcon fontSize="large" />,
          description: "Configuraciones avanzadas de la plataforma",
        },
      ]
    : [
        {
          title: "Mis Proyectos",
          icon: <AssignmentIcon fontSize="large" />,
          description: "Visualizar y administrar tus proyectos asignados",
        },
        {
          title: "Mi Equipo",
          icon: <PeopleIcon fontSize="large" />,
          description: "Ver los miembros del equipo de tu proyecto",
        },
      ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage: `url(${logoBackground})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "50%",
        backgroundPosition: "center",
        backgroundColor: "#f5f5f5",
        position: "relative",
      }}
    >
      {/* Overlay blanco translúcido */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          zIndex: 1,
        }}
      />

      {/* Contenido */}
      <Box sx={{ position: "relative", zIndex: 2, p: 4 }}>
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            ¡Bienvenido {user?.name || ""}!
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {isAdmin
              ? "Tenés control total del sistema. Usá las herramientas abajo para gestionar la plataforma."
              : "Aquí tenés un resumen de tu espacio de trabajo y acceso rápido a tus herramientas."}
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          {quickActions.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: "100%",
                  p: 2,
                  borderRadius: 4,
                  boxShadow: 5,
                  textAlign: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(6px)",
                  transition: "transform 0.2s",
                  "&:hover": {
                    transform: "scale(1.03)",
                  },
                }}
              >
                <CardContent>
                  <Box mb={2}>{action.icon}</Box>
                  <Typography variant="h6">{action.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {action.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default Dashboard;
