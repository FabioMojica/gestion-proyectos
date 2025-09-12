import { useState, useEffect, useMemo } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import CommitsLineGraph from "./CommitsLineGraph.jsx";
import CommitsLineGraphTableInfo from "./CommitsLineGraphTableInfo.jsx";
import { mockCommits } from "./mockCommits.js";
import { getGithubStats } from "../../../../api/github.js";

const CommitsDashboard = ({ project, useMock = true }) => {
  const [apiCommits, setApiCommits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pickers
  const [timeRange, setTimeRange] = useState("all");
  const [viewType, setViewType] = useState("graph");

  useEffect(() => {
    if (useMock) {
      setLoading(false);
      return;
    }

    const fetchCommits = async () => {
      try {
        setLoading(true);
        const githubIntegration = project.integrations?.find(
          (i) => i.platform.toLowerCase() === "github"
        );
        if (!githubIntegration) {
          setApiCommits([]);
          setLoading(false);
          return;
        }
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
      default:
        fromDate = new Date(0);
    }

    const commitsSource = useMock ? mockCommits.commits : apiCommits;
    return commitsSource.filter(
      (c) => new Date(c.commit.author.date) >= fromDate
    );
  }, [timeRange, apiCommits, useMock]);

  return (
    <Box minHeight={400}>
      {/* Pickers arriba alineados a la derecha */}
      <Box display="flex" justifyContent="flex-end" gap={2} mb={2}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel sx={{ fontSize: "0.8rem" }}>Periodo</InputLabel>
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            label="Periodo"
            sx={{ fontSize: "0.8rem" }}
          >
            <MenuItem value="weekly">Última semana</MenuItem>
            <MenuItem value="monthly">Último mes</MenuItem>
            <MenuItem value="six_months">Últimos 6 meses</MenuItem>
            <MenuItem value="all">Todo</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel sx={{ fontSize: "0.8rem" }}>Vista</InputLabel>
          <Select
            value={viewType}
            onChange={(e) => setViewType(e.target.value)}
            label="Vista"
            sx={{ fontSize: "0.8rem" }}
          >
            <MenuItem value="graph">Gráfico</MenuItem>
            <MenuItem value="table">Tabla</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Contenido */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height={300}>
          <CircularProgress />
        </Box>
      ) : filteredCommits.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" height={300}>
          <Typography variant="h6" color="text.secondary">
            No hay commits
          </Typography>
        </Box>
      ) : viewType === "graph" ? (
        <CommitsLineGraph project={project} timeRange={timeRange} commits={filteredCommits} />
      ) : (
        <CommitsLineGraphTableInfo project={project} timeRange={timeRange} commits={filteredCommits} />
      )}
    </Box>
  );
};

export default CommitsDashboard;
