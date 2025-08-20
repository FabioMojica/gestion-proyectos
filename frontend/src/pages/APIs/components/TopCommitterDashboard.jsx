// 📁 TopCommitterDashboard.jsx
import { useState, useEffect, useMemo } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from "recharts";
import { mockCommits } from "./gitHubCommitsLineChartjsx/mockCommits";
import { getGithubStats } from "../../../api/github";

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

const chartTypes = [
  { id: "pie", label: "Torta" },
  { id: "bar", label: "Barras" },
];

const COLORS = ["#1976d2", "#ff9800", "#4caf50", "#f44336", "#9c27b0", "#009688"];

const TopCommitterDashboard = ({ project, useMock = true }) => {
  const [timeRange, setTimeRange] = useState("all");
  const [viewType, setViewType] = useState("graph");
  const [chartType, setChartType] = useState("pie");
  const [apiCommits, setApiCommits] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1️⃣ Cargar datos
  useEffect(() => {
    if (useMock) {
      setLoading(false);
      return;
    }

    const fetchCommits = async () => {
      try {
        setLoading(true);
        const data = await getGithubStats(project.name, timeRange);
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

  // 2️⃣ Filtrar por rango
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

    const source = useMock ? mockCommits.commits : apiCommits;
    return source.filter(c => new Date(c.commit.author.date) >= fromDate);
  }, [timeRange, apiCommits, useMock]);

  // 3️⃣ Agrupar por usuario
  const commitCounts = useMemo(() => {
    const counts = {};
    filteredCommits.forEach(c => {
      const user = c.author?.login || "Desconocido";
      counts[user] = (counts[user] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredCommits]);

  // 4️⃣ Render de gráficos
  const renderChart = () => {
    if (chartType === "pie") {
      return (
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={commitCounts}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={120}
              label={({ name, value }) => `${name}: ${value}`}
            >
              {commitCounts.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === "bar") {
      return (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={commitCounts}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} interval={0}/>
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#1976d2" />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return null;
  };

  // 5️⃣ Render de tabla
  const renderTable = () => (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Usuario</TableCell>
          <TableCell>Commits</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {commitCounts.map((row, i) => (
          <TableRow key={i}>
            <TableCell>{row.name}</TableCell>
            <TableCell>{row.value}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  // 6️⃣ Render final
  return (
    <Box>
      {/* Pickers */}
      <Box display="flex" gap={2} mb={3}>
        <FormControl size="small">
          <InputLabel>Periodo</InputLabel>
          <Select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}  label="Periodo">
            {timeRanges.map(r => (
              <MenuItem key={r.id} value={r.id}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel>Vista</InputLabel>
          <Select value={viewType} onChange={(e) => setViewType(e.target.value)} label="Vista">
            {viewTypes.map(v => (
              <MenuItem key={v.id} value={v.id}>{v.label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        {viewType === "graph" && (
          <FormControl size="small">
            <InputLabel>Tipo de gráfico</InputLabel>
            <Select value={chartType} onChange={(e) => setChartType(e.target.value)} label="Tipo de gráfico">
              {chartTypes.map(c => (
                <MenuItem key={c.id} value={c.id}>{c.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Box>

      {/* Contenido */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height={300}>
          <CircularProgress />
        </Box>
      ) : commitCounts.length === 0 ? (
        <Typography align="center">No hay commits</Typography>
      ) : viewType === "graph" ? (
        renderChart()
      ) : (
        renderTable()
      )}
    </Box>
  );
};

export default TopCommitterDashboard;
