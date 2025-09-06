import { useState, useEffect, useMemo } from "react";
import { Box, FormControl, InputLabel, Select, MenuItem, CircularProgress } from "@mui/material";
import CommitsLineGraph from "../CommitsLineGraph.jsx";
import CommitsTableInfo from "../CommitsTableInfo.jsx";
import { mockCommits } from "./mockCommits.js"; 
import { getGithubStats } from "../../../../api/github.js";

const timeRanges = [
  { id: "weekly", label: "Última Semana" },
  { id: "monthly", label: "Último mes" },
  { id: "six_months", label: "Últimos 6 meses" },
  { id: "all", label: "Todo" },
];

const viewTypes = [
  { id: "graph", label: "Gráfico" },
  { id: "table", label: "Tabla" },
];

const CommitsDashboard = ({ project, useMock = false }) => {
  const [timeRange, setTimeRange] = useState("all");
  const [viewType, setViewType] = useState("graph");
  const [apiCommits, setApiCommits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  if (useMock) {
    setLoading(false);
    return;
  }

  const fetchCommits = async () => {
    try {
      setLoading(true);

      // Buscar la integración de GitHub
      const githubIntegration = project.integrations?.find(
        (i) => i.platform.toLowerCase() === "github"
      );

      if (!githubIntegration) {
        console.error("No se encontró integración de GitHub para este proyecto");
        setApiCommits([]);
        setLoading(false);
        return;
      }

      // Pasar el nombre del repo desde la integración
      const data = await getGithubStats(githubIntegration.name, timeRange);
      setApiCommits(data.commits);
    } catch (err) {
      console.error("Error fetching commits:", err);
      setApiCommits([]);
    } finally {
      setLoading(false);
    }
  };

  fetchCommits();
}, [project, timeRange, useMock]);



  const filteredCommits = useMemo(() => {
    const now = new Date();
    let fromDate;

    switch (timeRange) {
      case "weekly":
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "monthly":
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "six_months":
        fromDate = new Date(now.getTime() - 6 * 30 * 24 * 60 * 60 * 1000);
        break;
      case "all":
      default:
        fromDate = new Date(0);
    }

    const commitsSource = useMock 
      ? mockCommits.commits 
      : apiCommits;

    return commitsSource.filter(c => new Date(c.commit.author.date) >= fromDate);
  }, [timeRange, apiCommits, useMock]);

  return (
    <Box>
      <Box display="flex" gap={2} mb={3}>
        <FormControl>
          <InputLabel>Periodo</InputLabel>
          <Select
            label="Periodo"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            size="small"
          >
            {timeRanges.map(r => (
              <MenuItem key={r.id} value={r.id}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl>
          <InputLabel>Vista</InputLabel>
          <Select
            label="Vista"
            value={viewType}
            onChange={(e) => setViewType(e.target.value)}
            size="small"
          >
            {viewTypes.map(v => (
              <MenuItem key={v.id} value={v.id}>{v.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box minHeight={300}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <CircularProgress />
          </Box>
        ) : filteredCommits.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            No hay commits
          </Box>
        ) : viewType === "graph" ? (
          <CommitsLineGraph commits={filteredCommits} />
        ) : (
          <CommitsTableInfo commits={filteredCommits} />
        )}
      </Box>
    </Box>
  );
};

export default CommitsDashboard;
