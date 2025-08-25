import { useState } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import FacebookIcon from "@mui/icons-material/Facebook";

// Aquí irían tus componentes de gráficas de Facebook
import PostsTimelineChart from "./facebookComponents/PostsTimelineChart";
import PostInteractionsChart from "./facebookComponents/PostInteractionsChart";
import TotalInteractionsChart from "./facebookComponents/TotalInteractionsChart";

const dashboardOptions = [
  { id: "all", label: "Todos los análisis" },
  { id: "timeline", label: "Posts en el tiempo" },
  { id: "interactions_per_post", label: "Interacciones por post" },
  { id: "total_interactions", label: "Suma de interacción en el tiempo" },
];

const FacebookDashboard = ({ project }) => {
  const [selectedDashboard, setSelectedDashboard] = useState("all");

  const renderSelectedDashboard = () => {
    switch (selectedDashboard) {
      case "timeline":
        return <PostsTimelineChart project={project} />;
      case "interactions_per_post":
        return <PostInteractionsChart project={project} />;
      case "total_interactions":
        return <TotalInteractionsChart project={project} />;
      case "all":
        return (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <PostsTimelineChart project={project} />
            <PostInteractionsChart project={project} />
            <TotalInteractionsChart project={project} />
          </Box>
        );
      default:
        return <Typography>Selecciona un análisis para mostrar datos</Typography>;
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        {/* HEADER */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 3,
          }}
        >
          <FacebookIcon sx={{ fontSize: 50, color: "#1877F2" }} />
          <Typography variant="h3" component="div">
            Facebook
          </Typography>
        </Box>

        {/* SELECTOR DE DASHBOARD */}
        <Box sx={{ mb: 3 }}>
          <FormControl sx={{ minWidth: 260 }}>
            <InputLabel id="dashboard-type-label">Tipo de información</InputLabel>
            <Select
              label="Tipo de información"
              labelId="dashboard-type-label"
              value={selectedDashboard}
              onChange={(e) => setSelectedDashboard(e.target.value)}
            >
              {dashboardOptions.map((opt) => (
                <MenuItem key={opt.id} value={opt.id}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* DASHBOARD SELECCIONADO */}
        {renderSelectedDashboard()}
      </CardContent>
    </Card>
  );
};

export default FacebookDashboard;
