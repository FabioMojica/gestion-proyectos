import React from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography, Card, CardContent } from "@mui/material";
import RenderAvatar from "../../../components/RenderAvatar";

// Importa tus dashboards
import GithubDashboard from "./githubDashboard";
import FacebookDashboard from "./FacebookDashboard";
import InstagramDashboard from "./InstagramDashboard";
import LinkedinDashboard from "./LinkedinDashboard";

const DashboardPage = ({ platform }) => {
  const location = useLocation();

  // Leer query params
  const params = new URLSearchParams(location.search);
  const project = {
    id: params.get("id"),
    name: params.get("name"),
    image: params.get("image"),
  };

  if (!project.id) return <Typography>Cargando...</Typography>;

  // Elegir el componente según la plataforma
  const PlatformComponent =
    platform === "github"
      ? GithubDashboard
      : platform === "facebook"
      ? FacebookDashboard
      : platform === "instagram"
      ? InstagramDashboard
      : LinkedinDashboard;

  return (
    <Box>
      {/* Avatar y nombre del proyecto */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, mb: 3 }}>
        <RenderAvatar image={project.image} fallbackText={project.name} size={64} />
        <Typography variant="h4">{project.name}</Typography>
      </Box>

      {/* Dashboard */}
      <Card variant="outlined">
        <CardContent>
          <PlatformComponent project={project} />
        </CardContent>
      </Card>
    </Box>
  );
};

export default DashboardPage;
