import { useState, useEffect, useMemo } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Menu,
  MenuItem as DropdownItem,
  Checkbox,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { DataGrid } from "@mui/x-data-grid";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis
} from "recharts";

import { mockCommits } from "./mockCommits";
import { getGithubStats } from "../../../../api/github";
import { useToast } from "../../../../contexts/ToastContext";

const COLORS = ["#1976d2", "#ff9800", "#4caf50", "#f44336", "#9c27b0", "#009688"];

const TopCommitterDashboard = ({ project, useMock = true }) => {
  const [apiCommits, setApiCommits] = useState([]);
  const [loading, setLoading] = useState(true);
  const addToast = useToast();

  const [timeRange, setTimeRange] = useState("all");
  const [chartType, setChartType] = useState("todo");


  const pieRef = useRef();
  const barRef = useRef();

  // --- estados exportación ---
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  const exportOptions = [
    { id: "all", label: "Todas las gráficas" },
    { id: "table", label: "Tabla" },
    { id: "pie", label: "Gráfica de torta" },
    { id: "bar", label: "Gráfica de barras" },
  ];

  const handleExportClick = (event) => setAnchorEl(event.currentTarget);
  const handleCloseMenu = () => {
    setSelectedOptions([]);
    setAnchorEl(null);
  };

  const handleToggleOption = (id) => {
    setSelectedOptions((prev) => {
      const allOptionIds = exportOptions.filter(o => o.id !== "all").map(o => o.id);

      // Si se selecciona "all"
      if (id === "all") {
        // Si ya estaba seleccionado, desmarcamos todo
        if (prev.includes("all")) return [];
        // Si no estaba seleccionado, seleccionamos todo
        return ["all", ...allOptionIds];
      }

      // Para cualquier otra opción individual
      let newSelected = prev.includes(id)
        ? prev.filter(opt => opt !== id) // desmarcar
        : [...prev, id]; // marcar

      // Si desmarcamos alguna opción y estaba "all", quitar "all"
      if (prev.includes("all") && !newSelected.includes(id)) {
        newSelected = newSelected.filter(opt => opt !== "all");
      }

      // Si todas las opciones individuales están seleccionadas, marcar "all"
      const individualSelected = allOptionIds.every(opt => newSelected.includes(opt));
      if (individualSelected && !newSelected.includes("all")) {
        newSelected.push("all");
      }

      return newSelected;
    });
  };


  const handleOpenModal = () => {
    if (selectedOptions.length === 0) {
      addToast({ type: 'warning', message: 'Seleccione alguna opción para exportar.' });
      return;
    }
    setAnchorEl(null);
    setOpenModal(true);
  };


  const handleCloseModal = () => {
    setSelectedOptions([]);
    setOpenModal(false)
  };

  // --- commits ---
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
      case "weekly": fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
      case "monthly": fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
      case "six_months": fromDate = new Date(now.getTime() - 6 * 30 * 24 * 60 * 60 * 1000); break;
      default: fromDate = new Date(0);
    }
    const source = useMock ? mockCommits.commits : apiCommits;
    return source.filter(c => new Date(c.commit.author.date) >= fromDate);
  }, [timeRange, apiCommits, useMock]);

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

  // --- Excel ---
  const exportToExcel = (rows, filename = "export.xlsx") => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, filename);
  };

  const exportToPDF = async () => {
    const doc = new jsPDF();

    let yOffset = 10;

    if (selectedOptions.includes("table") || selectedOptions.includes("all")) {
      const tableColumn = ["Usuario", "Commits"];
      const tableRows = commitCounts.map(r => [r.name, r.value]);
      autoTable(doc, { head: [tableColumn], body: tableRows, startY: yOffset });
      yOffset = doc.lastAutoTable.finalY + 10;
    }

    if (selectedOptions.includes("pie") || selectedOptions.includes("all")) {
      const canvas = await html2canvas(pieRef.current);
      const imgData = canvas.toDataURL("image/png");
      doc.addImage(imgData, "PNG", 10, yOffset, 180, 90);
      yOffset += 100;
    }

    if (selectedOptions.includes("bar") || selectedOptions.includes("all")) {
      const canvas = await html2canvas(barRef.current);
      const imgData = canvas.toDataURL("image/png");
      doc.addImage(imgData, "PNG", 10, yOffset, 180, 90);
    }

    doc.save("commits.pdf");
  };



  // --- render charts ---
  const renderPie = () => (
    <Box>
      <Typography variant="h5" sx={{textAlign: 'center'}}>Gráfica de barras colaboradores del repositorio</Typography>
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
    </Box>
  );

  const renderBar = () => (
    <Box sx={{mt: 5}}>
      <Typography variant="h5" sx={{mb: 2, textAlign: 'center'}}>Gráfica de barras colaboradores del repositorio</Typography>
      <ResponsiveContainer width="100%" height={350}>
      <BarChart data={commitCounts}>
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} interval={0} />
        <Tooltip />
        <Legend />
        <Bar dataKey="value" fill="#1976d2" />
      </BarChart>
    </ResponsiveContainer>
    </Box>
  );

  const renderTable = () => {
    const columns = [
      { field: "name", headerName: "Usuario", flex: 2 },
      { field: "value", headerName: "Commits", flex: 1 },
    ];
    const rows = commitCounts.map((c, idx) => ({ id: idx, ...c }));
    return (
      <Box sx={{ height: 400, width: "100%", mt: 3 }}>
        <Typography variant="h5" sx={{mb: 2, textAlign: 'center'}}>Tabla de commits colaboradores del repositorio</Typography>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10, 20, 50]}
          autoHeight
          disableSelectionOnClick
        />
      </Box>
    );
  };

  // --- lógica modal exportación ---
  const shouldShowExcel = () => {
    return selectedOptions.length === 1 && selectedOptions.includes("table");
  };

  const shouldShowPDF = () => {
    if (selectedOptions.includes("all")) return true;
    if (selectedOptions.includes("table")) return true;
    if (selectedOptions.some(opt => opt !== "table")) return true;
    return false;
  };



  return (
    <Box>
      {/* Pickers + Botón Exportar */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} gap={2}>
        <Button variant="contained" onClick={handleExportClick}>
          Exportar
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseMenu}
        >
          {exportOptions.map((opt) => (
            <DropdownItem key={opt.id} onClick={() => handleToggleOption(opt.id)}>
              <Checkbox checked={selectedOptions.includes(opt.id)} />
              <ListItemText primary={opt.label} />
            </DropdownItem>
          ))}
          <DropdownItem onClick={handleOpenModal}>
            <Typography color="primary">Exportar seleccionado</Typography>
          </DropdownItem>
        </Menu>

        <Box display="flex" gap={2}>
          <FormControl size="small">
            <InputLabel id="periodo-label">Periodo</InputLabel>
            <Select
              labelId="periodo-label"
              value={timeRange}
              label="Periodo"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="weekly">Última semana</MenuItem>
              <MenuItem value="monthly">Último mes</MenuItem>
              <MenuItem value="six_months">Últimos 6 meses</MenuItem>
              <MenuItem value="all">Todo</MenuItem>
            </Select>
          </FormControl>


          <FormControl size="small">
            <InputLabel id="vista-label">Vista</InputLabel>
            <Select
              labelId="vista-label"
              value={chartType}
              label="Vista"
              onChange={(e) => setChartType(e.target.value)}
            >
              <MenuItem value="todo">Todas</MenuItem>
              <MenuItem value="bar">Barra</MenuItem>
              <MenuItem value="pie">Torta</MenuItem>
              <MenuItem value="table">Tabla</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Contenido */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height={300}>
          <CircularProgress />
        </Box>
      ) : commitCounts.length === 0 ? (
        <Typography align="center">No hay commits</Typography>
      ) : chartType === "todo" ? (
        <>
          <Box ref={pieRef}>{renderPie()}</Box>
          <Box ref={barRef}>{renderBar()}</Box>
          {renderTable()}
        </>
      ) : chartType === "pie" ? (
        <Box ref={pieRef}>{renderPie()}</Box>
      ) : chartType === "bar" ? (
        <Box ref={barRef}>{renderBar()}</Box>
      ) : (
        renderTable()
      )}


      {/* Modal de exportación */}
      <Dialog open={openModal} onClose={handleCloseModal}>
        <DialogTitle>Exportar selección</DialogTitle>
        <DialogContent>
          {shouldShowExcel() && (
            <Button
              variant="outlined"
              sx={{ mr: 2 }}
              onClick={() => exportToExcel(commitCounts, "commits.xlsx")}
            >
              Excel (.xlsx)
            </Button>
          )}
          {shouldShowPDF() && (
            <Button
              variant="contained"
              onClick={() => exportToPDF(commitCounts, "commits.pdf")}
            >
              PDF
            </Button>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TopCommitterDashboard;
