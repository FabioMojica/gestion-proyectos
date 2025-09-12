import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  FormControl,
  TextField,
  MenuItem,
  Button,
  IconButton,
} from "@mui/material";
import { useToast } from "../../contexts/ToastContext.jsx";
import { fetchAllOperationalProjects } from "../../api/operationalProjects.js";
import RenderAvatar from "../../components/RenderAvatar.jsx";
import { useNavigate } from "react-router-dom";
import { ArrowBackIos, ArrowForwardIos, Dashboard } from "@mui/icons-material";

// Dashboards
import FacebookDashboard from "./components/FacebookDashboard.jsx";
import InstagramDashboard from "./components/InstagramDashboard.jsx";
import LinkedinDashboard from "./components/LinkedinDashboard.jsx";
import GithubDashboard from "./components/gitHubComponents/githubDashboard.jsx";

const dashboards = {
  github: { label: "GitHub", route: "github", component: GithubDashboard },
  //facebook: { label: "Facebook", route: "facebook", component: FacebookDashboard },
  //instagram: { label: "Instagram", route: "instagram", component: InstagramDashboard },
  //linkedin: { label: "LinkedIn", route: "linkedin", component: LinkedinDashboard },
};

const ApisDashboardPage = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingProjectsList, setLoadingProjectsList] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const addToast = useToast();
  const navigate = useNavigate();

  // Fetch projects y seleccionar proyecto guardado
  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjectsList(true);
      try {
        const res = await fetchAllOperationalProjects();
        console.log(res)
        setProjects(res);

        const savedProjectId = Number(localStorage.getItem("selectedProjectId"));
if (savedProjectId) {
  const proj = res.find((p) => p.id === savedProjectId);
  if (proj) setSelectedProject(proj);
}

      } catch (error) {
        addToast({ type: "error", message: "Error al cargar lista de proyectos." });
      } finally {
        setLoadingProjectsList(false);
      }
    };
    fetchProjects();
  }, []);

  // Manejo de selección de proyecto
  const handleSelectProject = (proj) => {
    setSelectedProject(proj || null);
    setCurrentIndex(0);
    if (proj) {
      localStorage.setItem("selectedProjectId", proj.id);
    } else {
      localStorage.removeItem("selectedProjectId");
    }
  };

  // Rotación automática de dashboards
  useEffect(() => {
    if (!selectedProject?.integrations?.length || paused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % selectedProject.integrations.length);
    }, 100000);
    return () => clearInterval(interval);
  }, [selectedProject, paused]);

  const goNext = () => {
    if (!selectedProject?.integrations?.length) return;
    setCurrentIndex((prev) => (prev + 1) % selectedProject.integrations.length);
  };

  const goPrev = () => {
    if (!selectedProject?.integrations?.length) return;
    setCurrentIndex((prev) =>
      prev === 0 ? selectedProject.integrations.length - 1 : prev - 1
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Integraciones con APIs
      </Typography>

      {/* Selector de proyectos */}
      <Box
        sx={{
          position: "fixed",
          top: 84,
          right: 24,
          zIndex: 1200,
          bgcolor: "background.paper",
          boxShadow: 3,
          borderRadius: 2,
          p: 1,
          minWidth: 250,
        }}
      >
        <FormControl fullWidth>
          {!loadingProjectsList && projects.length > 0 ? (
            <TextField
              select
              label="Selecciona un proyecto"
              value={selectedProject?.id || ""}
              onChange={(e) => {
                const proj = projects.find((p) => p.id === e.target.value);
                handleSelectProject(proj || null);
              }}
            >
              {projects.map((proj) => (
                <MenuItem key={proj.id} value={proj.id}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <RenderAvatar
                      image={proj.image}
                      fallbackText={proj.name}
                      size={32}
                      type="project"
                    />
                    <span>{proj.name}</span>
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField label="Proyecto" placeholder="Cargando proyectos..." disabled />
          )}
        </FormControl>
      </Box>

      {/* Galería de dashboards */}
      <Box sx={{ mt: 4 }}>
        {!selectedProject ? (
          <Box
            sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}
          >
            <Typography variant="h6" color="text.secondary">
              Seleccione un proyecto para mostrar los dashboards
            </Typography>
          </Box>
        ) : selectedProject.integrations?.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "60vh",
              flexDirection: "column",
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Este proyecto no tiene integraciones con APIs
            </Typography>
            <Button
              variant="contained"
              onClick={() => (window.location.href = `/proyectos/${selectedProject.id}`)}
            >
              Integrarlo aquí
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "70vh",
              position: "relative",
            }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Flecha izquierda */}
            <IconButton
              onClick={goPrev}
              sx={{
                position: "fixed",
                left: 16,
                top: "50%",
                transform: "translateY(-50%)",
                bgcolor: "rgba(0,0,0,0.4)",
                color: "white",
                "&:hover": { bgcolor: "rgba(0,0,0,0.6)" },
                zIndex: 2000,
              }}
            >
              <ArrowBackIos />
            </IconButton>

            {/* Dashboard actual */}
            {(() => {
              const integration = selectedProject.integrations[currentIndex];
              const dash = dashboards[integration.platform];
              if (!dash) return null;
              const DashboardComponent = dash.component;
              return (
                <Box sx={{ width: "90%", height: "100%", position: "relative" }}>
                  <DashboardComponent project={selectedProject} integration={integration} />
                </Box>
              );
            })()}

            {/* Flecha derecha */}
            <IconButton
              onClick={goNext}
              sx={{
                position: "fixed",
                right: 16,
                top: "50%",
                transform: "translateY(-50%)",
                bgcolor: "rgba(0,0,0,0.4)",
                color: "white",
                "&:hover": { bgcolor: "rgba(0,0,0,0.6)" },
                zIndex: 2000,
              }}
            >
              <ArrowForwardIos />
            </IconButton>

            {/* Botón fijo para ir al dashboard */}
            {selectedProject?.integrations?.length > 0 && (
              <Button
                variant="contained"
                startIcon={<Dashboard />}
                sx={{
                  position: "fixed",
                  bottom: 24,
                  right: 24,
                  zIndex: 2000,
                }}
                onClick={() => {
                  const integration = selectedProject.integrations[currentIndex];
                  const dash = dashboards[integration.platform];
                  if (dash) {
                    navigate(`/apis/dashboard/${dash.route}/${selectedProject.id}`);
                  }
                }}
              >
                Ir al dashboard de {dashboards[selectedProject.integrations[currentIndex].platform].label}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ApisDashboardPage;
