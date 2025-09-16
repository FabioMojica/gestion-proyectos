import { useState, useEffect } from "react";
import { Container, Typography, Button, Box, CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import InfoIcon from '@mui/icons-material/Info';

import { fetchAllOperationalProjects } from "../../api/operationalProjects.js";
import { useToast } from "../../contexts/ToastContext.jsx";

import { Facebook, LinkedIn, GitHub, Twitter, ErrorOutline } from "@mui/icons-material";
import { FaInstagram } from "react-icons/fa";
import { SiGoogleanalytics, SiGoogleplay } from "react-icons/si";

import GithubDashboard from "./components/github/GithubDashboard.jsx";
import FacebookDashboard from "./components/facebook/FacebookDashboard.jsx";
import InstagramDashboard from "./components/instagram/InstagramDashboard.jsx";
import LinkedinDashboard from "./components/linkedin/LinkedinDashboard.jsx";
import TwitterDashboard from "./components/twitter/TwitterDashboard.jsx";
import GoogleAnalyticsDashboard from "./components/googleAnalytics/GoogleAnalyticsDashboard.jsx";
import GooglePlayConsoleDashboard from "./components/googlePlayConsole/GooglePlayConsoleDashboard.jsx";
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import CenteredMessage from "../../components/CenteredMessage.jsx";

import IntegrationSelector from "./components/IntegrationSelector.jsx";

import styles from "./ApisDashboardPage.module.css";


// ========================
// Dashboards
// ========================
const dashboards = {
  github: { label: "GitHub", icon: <GitHub fontSize="small" />, component: GithubDashboard },
  facebook: { label: "Facebook", icon: <Facebook fontSize="small" />, component: FacebookDashboard },
  instagram: { label: "Instagram", icon: <FaInstagram size={18} />, component: InstagramDashboard },
  linkedin: { label: "LinkedIn", icon: <LinkedIn fontSize="small" />, component: LinkedinDashboard },
  twitter: { label: "Twitter", icon: <Twitter fontSize="small" />, component: TwitterDashboard },
  googleAnalytics: { label: "Google Analytics", icon: <SiGoogleanalytics size={18} />, component: GoogleAnalyticsDashboard },
  googlePlay: { label: "Google Play Console", icon: <SiGoogleplay size={18} />, component: GooglePlayConsoleDashboard },
};

// ========================
// Componente principal
// ========================
const ApisDashboardPage = () => {
  const addToast = useToast();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const open = Boolean(anchorEl);

  // useEffect(() => {
  //   const fetchProjects = async () => {
  //     try {
  //       const res = await fetchAllOperationalProjects();
  //       setProjects(res);

  //       const projectWithIntegration = res.find((p) => p.integrations.length > 0);

  //       if (projectWithIntegration) {
  //         setSelectedProject(projectWithIntegration);

  //         const githubIntegration = projectWithIntegration.integrations.find(
  //           (i) => i.platform === "github"
  //         );

  //         if (githubIntegration) {
  //           setSelectedIntegration(githubIntegration);
  //         } else {
  //           setSelectedIntegration(projectWithIntegration.integrations[0]);
  //         }
  //       }
  //     } catch (err) {
  //       console.error(err);
  //       addToast({
  //         type: "error",
  //         message: "Hubo un error al cargar lista de proyectos. Inténtalo de nuevo más tarde.",
  //       });
  //       setError(true);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchProjects();
  // }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetchAllOperationalProjects();
        setProjects(res);

        // === Recuperar selección guardada en localStorage ===
        const savedProjectId = localStorage.getItem("selectedProjectId");
        const savedIntegrationPlatform = localStorage.getItem("selectedIntegrationPlatform");

        let projectToSelect = null;
        let integrationToSelect = null;

        if (savedProjectId && savedIntegrationPlatform) {
          // Convertir a string por si el id es number
          projectToSelect = res.find(p => String(p.id) === String(savedProjectId));
          if (projectToSelect) {
            integrationToSelect = projectToSelect.integrations.find(
              i => i.platform === savedIntegrationPlatform
            );
          }
        }

        // === Si no hay selección guardada o no existe en los proyectos actuales ===
        if (!projectToSelect || !integrationToSelect) {
          projectToSelect = res.find(p => p.integrations.length > 0);
          if (projectToSelect) {
            integrationToSelect =
              projectToSelect.integrations.find(i => i.platform === "github") ||
              projectToSelect.integrations[0];
          }
        }

        // === Actualizar estados ===
        setSelectedProject(projectToSelect || null);
        setSelectedIntegration(integrationToSelect || null);

      } catch (err) {
        console.error(err);
        addToast({
          type: "error",
          message: "Hubo un error al cargar la lista de proyectos. Inténtalo de nuevo más tarde.",
        });
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);



  const handleMenuClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  // const handleSelectIntegration = (project, integration) => {
  //   setSelectedProject(project);
  //   setSelectedIntegration(integration);
  //   setAnchorEl(null);
  // };

  const handleSelectIntegration = (project, integration) => {
    setSelectedProject(project);
    setSelectedIntegration(integration);
    setAnchorEl(null);

    // Guardar en localStorage
    localStorage.setItem("selectedProjectId", project.id);
    localStorage.setItem("selectedIntegrationPlatform", integration.platform);
  };


  const SelectedDashboard = selectedIntegration
    ? dashboards[selectedIntegration.platform]?.component
    : null;

  // ===== Render principal =====
  if (loading) {
    return <CenteredMessage icon={<CircularProgress />} text="Cargando..." />;
  }

  if (error) {
    return (
      <CenteredMessage
        icon={<ErrorOutlineIcon sx={{ fontSize: 80, color: '#d13212' }} />}
        text="Ocurrió un error al cargar los proyectos."
        buttonText="Reintentar"
        onButtonClick={() => window.location.reload()}
      />
    );
  }

  // Caso: no hay proyectos
  if (projects.length === 0) {
    return (
      <CenteredMessage
        icon={<ErrorOutlineIcon sx={{ fontSize: 80, color: '#FFA726' }} />}
        text="No tienes ningún proyecto registrado"
        buttonText="Ir a proyectos"
        onButtonClick={() => navigate("/proyectos")}
      />
    );
  }

  const hasProjectsWithIntegrations = projects.some((p) => p.integrations.length > 0);

  if (!hasProjectsWithIntegrations) {
    return (
      <CenteredMessage
        icon={<ErrorOutlineIcon sx={{ fontSize: 80, color: '#FFA726' }} />}
        text="No tienes ningún proyecto con integraciones"
        buttonText="Ir a proyectos"
        onButtonClick={() => navigate("/proyectos")}
      />
    );
  }


  return (
    <Box className={styles.pageConteiner}>
      <IntegrationSelector
        projects={projects}
        dashboards={dashboards}
        selectedProject={selectedProject}
        selectedIntegration={selectedIntegration}
        loading={loading}
        anchorEl={anchorEl}
        open={open}
        onMenuClick={handleMenuClick}
        onCloseMenu={() => setAnchorEl(null)}
        onSelectIntegration={handleSelectIntegration}
      />

      {SelectedDashboard ? (
        <SelectedDashboard
          integration={selectedIntegration}
          project={selectedProject}
        />
      ) : (
        <CenteredMessage
          text="Selecciona una integración desde el menú para ver su dashboard"
        />
      )}
    </Box>
  );
};

export default ApisDashboardPage;
