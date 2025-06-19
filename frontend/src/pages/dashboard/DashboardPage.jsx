import { Box, Typography, Grid, Card, CardContent } from "@mui/material";
import { useAuth } from "../../contexts/AuthProvider";
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import AssignmentIcon from '@mui/icons-material/Assignment';
import logoBackground from '../../assets/logoLabTecnoSocial.png';
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const adminActions = [
    {
      title: "Planificación Estratégica",
      icon: <DashboardCustomizeIcon fontSize="large" />,
      description: "Gestionar misión, objetivos y programas",
      route: "/planificacion/estrategica",
    },
    {
      title: "Proyectos",
      icon: <AssignmentIcon fontSize="large" />,
      description: "Ver y administrar todos los proyectos",
      route: "/proyectos",
    },
    {
      title: "Planificación Operativa",
      icon: <DashboardCustomizeIcon fontSize="large" />,
      description: "Gestionar los proyectos operativos por año",
      route: "/planificacion/operativa",
    }
  ];

  const coordinatorActions = [
    {
      title: "Mis Proyectos",
      icon: <AssignmentIcon fontSize="large" />,
      description: "Visualizar y administrar tus proyectos asignados",
      route: "/proyectos",
    }
  ];

  const actionsToShow = isAdmin ? adminActions : coordinatorActions;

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
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          zIndex: 1,
        }}
      />

      <Box sx={{ position: "relative", zIndex: 2, p: 4 }}>
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            ¡Bienvenid@ {user?.firstName?.split(" ")[0] || ""}!
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {isAdmin
              ? "Tienes el control total del sistema. Accede a los módulos disponibles abajo."
              : "Resumen de tus proyectos y herramientas disponibles."}
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          {actionsToShow.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                onClick={() => navigate(action.route)}
                sx={{
                  height: "100%",
                  p: 2,
                  borderRadius: 4,
                  boxShadow: 5,
                  textAlign: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.65)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  cursor: "pointer",
                  "&:hover": {
                    transform: "scale(1.03)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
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
