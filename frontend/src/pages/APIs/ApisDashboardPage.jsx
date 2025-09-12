import { useState, useEffect } from "react";
import { Box, Typography, FormControl, TextField, MenuItem, Button, IconButton } from "@mui/material";
import { useToast } from "../../contexts/ToastContext.jsx";
import { fetchAllOperationalProjects } from "../../api/operationalProjects.js";
import RenderAvatar from "../../components/RenderAvatar.jsx";

import FacebookDashboard from "./components/FacebookDashboard.jsx";
import InstagramDashboard from "./components/InstagramDashboard.jsx";
import LinkedinDashboard from "./components/LinkedinDashboard.jsx";
import GithubDashboard from "./components/gitHubComponents/githubDashboard.jsx";

import { Facebook, Instagram, LinkedIn, GitHub } from "@mui/icons-material";

import styles from "./ApisDashboardPage.module.css";

const dashboards = {
  github: { label: "GitHub", icon: <GitHub />, component: GithubDashboard },
  facebook: { label: "Facebook", icon: <Facebook />, component: FacebookDashboard },
  instagram: { label: "Instagram", icon: <Instagram />, component: InstagramDashboard },
  linkedin: { label: "LinkedIn", icon: <LinkedIn />, component: LinkedinDashboard },
};

const ApisDashboardPage = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingProjectsList, setLoadingProjectsList] = useState(false);
  const [currentPlatform, setCurrentPlatform] = useState(null);
  const addToast = useToast();

  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjectsList(true);
      try {
        const res = await fetchAllOperationalProjects();
        setProjects(res);

        const savedProjectId = Number(localStorage.getItem("selectedProjectId"));
        if (savedProjectId) {
          const proj = res.find((p) => p.id === savedProjectId);
          if (proj) {
            setSelectedProject(proj);
            const githubIntegration = proj.integrations?.find(i => i.platform === "github");
            setCurrentPlatform(githubIntegration?.platform || proj.integrations?.[0]?.platform || null);
          }
        }
      } catch (error) {
        addToast({ type: "error", message: "Error al cargar lista de proyectos." });
      } finally {
        setLoadingProjectsList(false);
      }
    };
    fetchProjects();
  }, []);

  const handleSelectProject = (proj) => {
    setSelectedProject(proj || null);
    if (proj) {
      localStorage.setItem("selectedProjectId", proj.id);
      const githubIntegration = proj.integrations?.find(i => i.platform === "github");
      setCurrentPlatform(githubIntegration?.platform || proj.integrations?.[0]?.platform || null);
    } else {
      localStorage.removeItem("selectedProjectId");
      setCurrentPlatform(null);
    }
  };

  return (
    <Box className={styles.container}>
      {/* Header */}
      <Box className={styles.header}>
        <Typography variant="h4" gutterBottom sx={{ display: "flex", alignItems: "center" }}>
          Dashboard de integraciones con APIs
        </Typography>
        {selectedProject && selectedProject.integrations?.length > 0 && (
          <Box className={styles.platformIcons}>
            {selectedProject.integrations.map((int) => {
              const dash = dashboards[int.platform];
              if (!dash) return null;
              return (
                <IconButton
                  key={int.platform}
                  color={currentPlatform === int.platform ? "primary" : "default"}
                  onClick={() => setCurrentPlatform(int.platform)}
                  size="medium"
                  sx={{ borderRadius: 1, "&:hover": { bgcolor: "action.hover" } }}
                >
                  {dash.icon}
                </IconButton>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Project selector */}
      <Box className={styles.projectSelectorBox}>
        <FormControl fullWidth size="small">
          {!loadingProjectsList && projects.length > 0 ? (
            <TextField
              select
              label="Proyecto"
              value={selectedProject?.id || ""}
              onChange={(e) => {
                const proj = projects.find((p) => p.id === e.target.value);
                handleSelectProject(proj || null);
              }}
              size="small"
              InputProps={{ className: styles.projectSelectInput }}
              InputLabelProps={{ className: styles.projectSelectLabel }}
              SelectProps={{
                renderValue: (value) => {
                  const proj = projects.find((p) => p.id === value);
                  if (!proj) return "";
                  return (
                    <Box className={styles.selectedProject}>
                      <RenderAvatar image={proj.image} fallbackText={proj.name} size={28} type="project" />
                      <span className={styles.projectName}>{proj.name}</span>
                    </Box>
                  );
                },
              }}
            >
              {projects.map((proj) => (
                <MenuItem key={proj.id} value={proj.id} className={styles.projectMenuItem} title={proj.name}>
                  <RenderAvatar image={proj.image} fallbackText={proj.name} size={28} type="project" />
                  <span className={styles.projectName}>{proj.name}</span>
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField label="Proyecto" placeholder="Cargando proyectos..." disabled size="small" />
          )}
        </FormControl>
      </Box>

      {/* Dashboard content */}
      <Box className={styles.dashboardContent}>
        {!selectedProject ? (
          <Box className={styles.centerMessage}>
            <Typography variant="h6" color="text.secondary">
              Seleccione un proyecto para mostrar los dashboards
            </Typography>
          </Box>
        ) : selectedProject.integrations?.length === 0 ? (
          <Box className={styles.centerMessage}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Este proyecto no tiene integraciones con APIs
            </Typography>
            <Button variant="contained" onClick={() => (window.location.href = `/proyectos/${selectedProject.id}`)}>
              Integrarlo aquí
            </Button>
          </Box>
        ) : currentPlatform ? (
          (() => {
            const integration = selectedProject.integrations.find((i) => i.platform === currentPlatform);
            const DashboardComponent = dashboards[currentPlatform].component;
            return <DashboardComponent project={selectedProject} integration={integration} />;
          })()
        ) : null}
      </Box>
    </Box>
  );
};

export default ApisDashboardPage;
