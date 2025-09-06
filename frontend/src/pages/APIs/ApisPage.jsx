import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  FormControl,
  TextField,
  Card,
  CardContent,
  Autocomplete,
  Grid,
  IconButton,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useToast } from "../../contexts/ToastContext";
import { fetchAllOperationalProjects } from "../../api/operationalProjects.js";
import RenderAvatar from "../../components/RenderAvatar.jsx";

import GithubDashboard from "./components/githubDashboard.jsx";
import FacebookDashboard from "./components/FacebookDashboard.jsx";
import InstagramDashboard from "./components/InstagramDashboard.jsx";
import LinkedinDashboard from "./components/LinkedinDashboard.jsx";

const dashboards = [
  { id: "github", label: "GitHub", route: "/dashboard/github" },
  { id: "facebook", label: "Facebook", route: "/dashboard/facebook" },
  { id: "instagram", label: "Instagram", route: "/dashboard/instagram" },
  { id: "linkedin", label: "LinkedIn", route: "/dashboard/linkedin" },
];

const ApisPage = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingProjectsList, setLoadingProjectsList] = useState(false);
  const addToast = useToast();

  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjectsList(true);
      try {
        const res = await fetchAllOperationalProjects();
        setProjects(res);
      } catch (error) {
        addToast({ type: "error", message: "Error al cargar lista de proyectos." });
      } finally {
        setLoadingProjectsList(false);
      }
    };
    fetchProjects();
  }, []);

  // Abrir dashboard en nueva pestaña pasando el proyecto como query params
  const handleOpenInNewTab = (route, project) => {
    if (!project) return;
    const params = new URLSearchParams({
      id: project.id,
      name: project.name,
      image: project.image || "",
    });
    window.open(`${route}?${params.toString()}`, "_blank");
  };

  const renderDashboardComponent = (id) => {
    switch (id) {
      case "github":
        return <GithubDashboard project={selectedProject} />;
      case "facebook":
        return <FacebookDashboard project={selectedProject} />;
      case "instagram":
        return <InstagramDashboard project={selectedProject} />;
      case "linkedin":
        return <LinkedinDashboard project={selectedProject} />;
      default:
        return null; 
    }
  };

  return (
    <Box sx={{ px: 4 }}>
      <Typography variant="h4" gutterBottom>
        Integraciones con APIs
      </Typography>

      {/* Selector de proyecto */}
      <Card variant="outlined" sx={{ maxWidth: "100%" }}>
        <CardContent>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <FormControl sx={{ minWidth: 250 }}>
              {!loadingProjectsList && projects.length > 0 ? (
                <Autocomplete
                  options={projects}
                  getOptionLabel={(option) => option.name || ""}
                  value={selectedProject}
                  onChange={(event, newValue) => setSelectedProject(newValue)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Selecciona un proyecto"
                      placeholder="Buscar proyecto..."
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: selectedProject ? (
                          <Box sx={{ display: "flex", alignItems: "center", mr: 1 }}>
                            <RenderAvatar
                              image={selectedProject.image}
                              fallbackText={selectedProject.name}
                              size={32}
                              type="project"
                            />
                          </Box>
                        ) : null,
                      }}
                    />
                  )}
                  renderOption={(props, option) => {
                    const { key, ...rest } = props;
                    return (
                      <li key={option.id} {...rest}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <span>{option.name}</span>
                          <RenderAvatar
                            image={option.image}
                            fallbackText={option.name}
                            size={32}
                            type="project"
                          />
                        </Box>
                      </li>
                    );
                  }}

                />
              ) : (
                <TextField label="Proyecto" placeholder="Cargando proyectos..." disabled />
              )}
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      {/* Dashboards en filas de 2 */}
      <Box sx={{ mt: 4 }}>
        {!selectedProject ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: 200,
            }}
          >
            <Typography variant="h6" color="text.secondary">
              Seleccione un proyecto para mostrar los dashboards
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {dashboards.map(({ id, label, route }) => (
              <Grid item xs={12} md={6} key={id}>
                <Card variant="outlined" sx={{ position: "relative" }}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                      <Typography variant="h6">{label}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenInNewTab(route, selectedProject)}
                      >
                        <OpenInNewIcon />
                      </IconButton>
                    </Box>
                    {renderDashboardComponent(id)}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default ApisPage;
