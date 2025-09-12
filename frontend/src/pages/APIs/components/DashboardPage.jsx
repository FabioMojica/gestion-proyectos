import React from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography, Card, CardContent, CircularProgress } from "@mui/material";
import RenderAvatar from "../../../components/RenderAvatar";

// Importa tus dashboards
import GithubDashboard from "./gitHubComponents/GithubDashboard";
import FacebookDashboard from "./FacebookDashboard";
import InstagramDashboard from "./InstagramDashboard";
import LinkedinDashboard from "./LinkedinDashboard";

const DashboardPage = ({ platform }) => {
  const { state } = useLocation();
  const project = state?.project;

  console.log(platform)

  console.log(project)


  if (!project?.id)
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80vh",
        }}
      >
        <CircularProgress />
      </Box>
    );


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
        <RenderAvatar image={project.image} fallbackText={project.name} type="project" size={64} />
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
