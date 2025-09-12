import { useEffect, useState } from "react";
import { Card, CardContent, Typography, Button, Box, CircularProgress, FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import GithubIcon from "@mui/icons-material/GitHub";
import DashboardSection from "./DashboardSection";
import { mockCommits } from "./mockCommits.js";
import PieChart from "./views/colaborators/PieChart.jsx";
import BarChart from "./views/colaborators/BarChart.jsx";
import CommitsLineGraphTableInfo from "./views/repoActivity/CommitsLineGraphTableInfo.jsx";
import CommitsLineGraph from "./views/repoActivity/CommitsLineGraph.jsx";
import { applyFilter, countCommitsByUser } from "../../../../utils/githubApiUtils/applyFilter.js";
import CommitsHeatmap from "./views/repoActivity/CommitsHeapMap.jsx";
import { getGithubStats, getGithubBranches } from "../../../../api/github.js";
import { useToast } from "../../../../contexts/ToastContext.jsx";
import ExportGitHubChartsModal from "./ExportGitHubChartsModal.jsx";

const COLORS = ["#1976d2", "#ff9800", "#4caf50", "#f44336", "#9c27b0", "#009688"];

const GithubDashboard = ({ project, useMock = false }) => {
  const [loading, setLoading] = useState(true);
  const [commitsData, setCommitsData] = useState([]);
  const addToast = useToast();

  const [branches, setBranches] = useState([]);
  const [branch, setBranch] = useState("");
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [timeRange, setTimeRange] = useState("all");

  const [openExportModal, setOpenExportModal] = useState(false);

  useEffect(() => {
    const fetchBranches = async () => {
      setLoadingBranches(true);
      try {
        if (useMock) {
          const mockBranches = ["main", "dev", "feature"];
          setBranches(mockBranches.map(name => ({ name })));
          setBranch(mockBranches.includes("main") ? "main" : mockBranches[0]);
        } else {
          const githubIntegration = project.integrations.find(
            (i) => i.platform.toLowerCase() === "github"
          );

          if (!githubIntegration) {
            setBranches([]);
            setBranch("");
            return;
          }

          const branchData = await getGithubBranches(githubIntegration.name);
          setBranches(branchData);

          // Seleccionar "main" si existe, si no la primera rama
          const mainBranch = branchData.find(b => b.name === "main");
          setBranch(mainBranch ? mainBranch.name : branchData[0]?.name || "");
        }
      } catch (err) {
        console.error("Error al cargar ramas:", err);
        addToast({ type: 'error', message: 'Error al cargar las ramas del repositorio. Inténtalo de nuevo más tarde.' });
        setBranches([]);
        setBranch("");
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
  }, [project, useMock]);

  useEffect(() => {
    if (!branch) return;

    const fetchCommits = async () => {
      setLoading(true);
      try {
        if (useMock) {
          setCommitsData(mockCommits.commits);
          return;
        }

        const githubIntegration = project.integrations.find(
          (i) => i.platform.toLowerCase() === "github"
        );

        if (!githubIntegration) {
          setCommitsData([]);
          return;
        }

        const data = await getGithubStats(githubIntegration.name, timeRange, branch);
        setCommitsData(data.commits);
      } catch (err) {
        addToast({ type: 'error', message: 'Error al cargar los datos del repositorio.' });
        console.error(err);
        setCommitsData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCommits();
  }, [project, useMock, branch, timeRange]);

  const sections = [
    {
      title: "Colaboradores",
      charts: [
        {
          title: "Top Committers (Pie)",
          component: (filter) => {
            const filtered = applyFilter(commitsData, filter);
            const commitCounts = countCommitsByUser(filtered);
            return <PieChart commitArray={commitCounts} COLORS={COLORS} />;
          },
          cols: 3,
        },
        {
          title: "Top Committers (Bar)",
          component: (filter) => {
            const filtered = applyFilter(commitsData, filter);
            const commitCounts = countCommitsByUser(filtered);
            return <BarChart commitArray={commitCounts} COLORS={COLORS} />;
          },
          cols: 3,
        },
      ],
    },
    {
      title: "Actividad en el repositorio",
      charts: [
        {
          title: "Heatmap de commits",
          component: (filter) => {
            const filtered = applyFilter(commitsData, filter);
            return <CommitsHeatmap commitsData={filtered} />;
          },
          cols: 1,
        },
        {
          title: "Gráfica de líneas",
          component: (filter) => {
            const filtered = applyFilter(commitsData, filter);
            return <CommitsLineGraph commitsData={filtered} />;
          },
          cols: 1,
        },
        {
          title: "Vista Tabla",
          component: (filter) => {
            const filtered = applyFilter(commitsData, filter);
            return <CommitsLineGraphTableInfo commitsData={filtered} />;
          },
          cols: 1,
        },
      ],
    },
  ];

  return (
    <Card variant="outlined">
      <CardContent>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
          <GithubIcon sx={{ fontSize: 50, color: "#000" }} />
          <Typography variant="h3">GitHub Dashboard</Typography>

          {/* Picker de TimeRange */}
          <FormControl size="small" sx={{ ml: 2, minWidth: 140 }} disabled={branches.length === 0}>
            <InputLabel id="time-range-label">Periodo</InputLabel>
            <Select
              labelId="time-range-label"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Periodo"
            >
              <MenuItem value="week">Última semana</MenuItem>
              <MenuItem value="month">Último mes</MenuItem>
              <MenuItem value="6months">Últimos 6 meses</MenuItem>
              <MenuItem value="all">Todo</MenuItem>
            </Select>
          </FormControl>

          {/* Picker de Branch */}
          {branches.length > 0 && (
            <FormControl size="small" sx={{ ml: 1, minWidth: 140 }}>
              <InputLabel id="branch-label">Rama</InputLabel>
              {loadingBranches ? (
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", p: 1 }}>
                  <CircularProgress size={20} />
                </Box>
              ) : (
                <Select
                  labelId="branch-label"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  label="Rama"
                >
                  {branches.map((b) => (
                    <MenuItem key={b.name} value={b.name}>
                      {b.name}
                    </MenuItem>
                  ))}
                </Select>
              )}
            </FormControl>
          )}


          <Button variant="contained" sx={{ ml: "auto" }} onClick={() => setOpenExportModal(true)} disabled={branches.length === 0}>
            Exportar
          </Button>
        </Box>

        {/* Contenido principal */}
        {loadingBranches ? (
          <Box display="flex" justifyContent="center" alignItems="center" height={300}>
            <CircularProgress />
          </Box>
        ) : branches.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" height={300}>
            <Typography variant="h6" color="text.secondary">
              Este repositorio no tiene ninguna rama. Cree ramas y ejecute commits para ver el dashboard del repositorio.
            </Typography>
          </Box>
        ) : loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height={300}>
            <CircularProgress />
          </Box>
        ) : (
          sections.map((sec, idx) => (
            <DashboardSection key={idx} title={sec.title} charts={sec.charts} timeRange={timeRange} branch={branch} />
          ))
        )}
      </CardContent>

      <ExportGitHubChartsModal
        open={openExportModal}
        onClose={() => setOpenExportModal(false)}
        sections={sections}
      />
    </Card>
  );
};

export default GithubDashboard;
