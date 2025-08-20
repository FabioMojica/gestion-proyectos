import { useState } from "react";
import { Box, FormControl, InputLabel, Select, MenuItem, Card, CardContent, Typography } from "@mui/material";
import CommitsDashboard from "./gitHubCommitsLineChartjsx/CommitsDashboard";
import TopCommitterDashboard from "./TopCommitterDashboard";

const dashboardOptions = [
  { id: "commits", label: "Commits por periodos de tiempo" },
  { id: "top_committer", label: "Cantidad de commits de los colaboradores" },
  // Más opciones futuras...
];

const GithubDashboard = ({ project }) => {
  const [selectedDashboard, setSelectedDashboard] = useState("commits");

  const renderSelectedDashboard = () => {
    switch (selectedDashboard) {
      case "commits":
        return <CommitsDashboard project={project} />;
      case "top_committer":
        return <TopCommitterDashboard project={project} />;
      default:
        return <Typography>Selecciona un análisis para mostrar datos</Typography>;
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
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
                <MenuItem key={opt.id} value={opt.id}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {renderSelectedDashboard()}
      </CardContent>
    </Card>
  );
};

export default GithubDashboard;
