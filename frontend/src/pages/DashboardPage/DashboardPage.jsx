import { Box, Typography, Grid, Card, CardContent } from "@mui/material";
import { useAuth } from "../../contexts/AuthProvider";

import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import AssignmentIcon from '@mui/icons-material/Assignment';
import logoBackground from '../../assets/logoLabTecnoSocial.png';
import { useNavigate } from "react-router-dom";
import styles from './Dashboard.module.css';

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
    <Box className={styles.container} style={{ backgroundImage: `url(${logoBackground})` }}>
      <Box className={styles.overlay} />
      <Box className={styles.content}>
        <Box className={styles.header}>
          <Typography variant="h3" className={styles.title}>
            ¡Bienvenid@ {user?.firstName?.split(" ")[0] || ""}!
          </Typography>
          <Typography variant="h6" className={styles.subtitle}>
            {isAdmin
              ? "Tienes el control total del sistema. Accede a los módulos disponibles abajo."
              : "Resumen de tus proyectos y herramientas disponibles."}
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          {actionsToShow.map((action, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card className={styles.card} onClick={() => navigate(action.route)}>
                <CardContent>
                  <Box className={styles.iconBox}>{action.icon}</Box>
                  <Typography variant="h6">{action.title}</Typography>
                  <Typography variant="body2" className={styles.description}>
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
