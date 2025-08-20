import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
} from "@mui/material";
import { useToast } from "../../contexts/ToastContext";
import { getProjectsByPlatform } from "../../api/apis";

import GithubDashboard from "./components/githubDashboard";

const ApisPage = () => {
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const addToast = useToast();

  const platforms = [
    { id: "github", label: "GitHub", icon: "./github-icon.svg" },
    { id: "facebook", label: "Facebook", icon: "./facebook-icon.svg" },
    { id: "instagram", label: "Instagram", icon: "./instagram-icon.svg" },
    { id: "google-analytics", label: "Google Analytics", icon: "./analitycs-icon.png" },
  ];

  useEffect(() => {
    if (!selectedPlatform) {
      setProjects([]);
      setSelectedProject(null);
      return;
    }

    const fetchProjects = async () => {
      setLoadingProjects(true);
      setProjects([]);
      setSelectedProject(null);

      try {
        const data = await getProjectsByPlatform(selectedPlatform);
        setProjects(data);
      } catch (error) {
        addToast?.({
          type: "error",
          message: "No se pudieron cargar los proyectos. Inténtalo de nuevo más tarde.",
        });
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [selectedPlatform]);

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Integraciones con APIs
      </Typography>

      <Card variant="outlined" sx={{ maxWidth: "100%" }}>
        <CardContent>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            {/* Seleccionar Plataforma */}
            <FormControl fullWidth variant="outlined">
              <InputLabel id="platform-label">Seleccionar Plataforma</InputLabel>
              <Select
                labelId="platform-label"
                label="Seleccionar Plataforma" // 👈 NECESARIO
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                renderValue={(value) => {
                  const plat = platforms.find((p) => p.id === value);
                  return plat ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <img
                        src={plat.icon}
                        alt={plat.label}
                        width={24}
                        height={24}
                        style={{ borderRadius: "50%" }}
                      />
                      <Typography>{plat.label}</Typography>
                    </Box>
                  ) : null;
                }}
              >
                {platforms.map((plat) => (
                  <MenuItem key={plat.id} value={plat.id}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <Typography>{plat.label}</Typography>
                      <img
                        src={plat.icon}
                        alt={plat.label}
                        width={24}
                        height={24}
                      />
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>


            <FormControl fullWidth variant="outlined" disabled={!selectedPlatform || loadingProjects}>
              <InputLabel id="project-label">Seleccionar Proyecto</InputLabel>
              {loadingProjects ? (
                <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : (
                <Select
                  labelId="project-label"
                  label="Seleccionar Proyecto" // 👈 NECESARIO
                  value={selectedProject?.id || ""}
                  onChange={(e) => {
                    const proj = projects.find((p) => p.id === e.target.value);
                    setSelectedProject(proj || null);
                  }}
                >
                  {projects.length > 0 ? (
                    projects.map((proj) => (
                      <MenuItem key={proj.id} value={proj.id}>
                        {proj.name}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>No hay proyectos disponibles</MenuItem>
                  )}
                </Select>
              )}
            </FormControl>

          </Box>
        </CardContent>
      </Card>

      {/* Mostrar dashboard solo si es GitHub y hay proyecto seleccionado */}
      {selectedPlatform === "github" && selectedProject && (
        <Box sx={{ mt: 4 }}>
          <GithubDashboard project={selectedProject} />
        </Box>
      )}
    </Box>
  );
};

export default ApisPage;
