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
import GitHubIcon from "@mui/icons-material/GitHub";
import CommitsDashboard from "./gitHubCommitsLineChartjsx/CommitsDashboard";
import TopCommitterDashboard from "./TopCommitterDashboard";

const dashboardOptions = [
  { id: "all", label: "Todos los análisis" }, 
  { id: "commits", label: "Commits por periodos de tiempo" },
  { id: "top_committer", label: "Cantidad de commits de los colaboradores" },
];

const GithubDashboard = ({ project }) => {
  console.log("poellaalal", project)
  const [selectedDashboard, setSelectedDashboard] = useState("all"); 

  const renderSelectedDashboard = () => {
    switch (selectedDashboard) {
      case "commits":
        return <CommitsDashboard project={project} />;
      case "top_committer":
        return <TopCommitterDashboard project={project} />;
      case "all":
        return (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <CommitsDashboard project={project} />
            <TopCommitterDashboard project={project} />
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
          <GitHubIcon sx={{ fontSize: 50 }} />
          <Typography variant="h3" component="div">
            Github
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

export default GithubDashboard;
