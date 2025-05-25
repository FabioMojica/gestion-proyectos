import { useState, useEffect } from "react";
import { MenuItem, Select, FormControl, InputLabel, Box, Typography } from "@mui/material";
import StrategicPlanningColumnsView from "./StrategicPlanningColumnsView";
import StrategicPlanningTreeView from "./StrategicPlanningTreeView";
import mockData from "./mockData";

const StrategicPlanningDashboardPage = () => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState("");
  const [selectedView, setSelectedView] = useState("Columna");  

  useEffect(() => {
    const fetchTables = async () => {
      const response = await fetch(`/api/tables?year=${selectedYear}`);
      const data = await response.json();
      setTables(data);
      setSelectedTable(data.length ? data[0] : "");
    };

    fetchTables();
  }, [selectedYear]);

  const handleYearChange = (event) => {
    setSelectedYear(event.target.value);
  };

  const handleViewChange = (event) => {
    setSelectedView(event.target.value); // Cambiar la vista seleccionada
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="flex-start" minHeight="100vh" gap={3}>
      <Typography variant="h5">Planificación Estratégica</Typography>

      <Box display="flex" gap={2} justifyContent="center" sx={{ width: '100%' }}>
        <FormControl sx={{ minWidth: 150 }} variant="outlined">
          <InputLabel>Año</InputLabel>
          <Select value={selectedYear} onChange={handleYearChange} label="Año">
            {[...Array(10)].map((_, index) => {
              const year = currentYear - index;
              return (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>

        {/* Picker para seleccionar la vista */}
        <FormControl sx={{ minWidth: 150 }} variant="outlined">
          <InputLabel>Seleccionar Vista</InputLabel>
          <Select value={selectedView} onChange={handleViewChange} label="Seleccionar Vista">
            <MenuItem value="Columna">Columna</MenuItem>
            <MenuItem value="Documento">Documento</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {selectedTable && <Table year={selectedYear} table={selectedTable} />}

      {/* Renderizar la vista seleccionada */}
      {selectedView === "Columna" && <StrategicPlanningColumnsView />}
      {selectedView === "Documento" && <StrategicPlanningTreeView />}
    </Box>
  );
};

export default StrategicPlanningDashboardPage;
