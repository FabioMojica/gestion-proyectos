import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Container, Box, Typography, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import OperationalPlanningTable from "./OperationalPlannigTable";
import OperationalPlanningReadOnlyTable from "./OperationalPlanningReadOnlyTable";

const VIEW_MODE_KEY = "operationalPlanningViewMode";

const OperationalPlanningDashboardPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [selectedProjectId, setSelectedProjectId] = useState(id || "");

  useEffect(() => {
    if (selectedProjectId) {
      navigate(`/planificacion/operativa/${selectedProjectId}`, { replace: true });
    } else {
      navigate(`/planificacion/operativa`, { replace: true });
    }
  }, [selectedProjectId, navigate]);

  useEffect(() => {
    if (id !== selectedProjectId) {
      setSelectedProjectId(Number(id) || "");
    }
  }, [id]);

  // Leer el modo de vista desde localStorage en la inicialización del estado
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem(VIEW_MODE_KEY) || "editable";
  });

  
  useEffect(() => {
    localStorage.setItem(VIEW_MODE_KEY, viewMode);
  }, [viewMode]);

  return (
    <Container maxWidth={false} sx={{ padding: 1 }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center', justifyContent: 'center', marginY: 3}}>
        <Typography variant="h4" >
          Planificación Operativa
        </Typography>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel id="view-mode-label">Modo de vista</InputLabel>
          <Select
            labelId="view-mode-label"
            value={viewMode}
            label="Modo de vista"
            onChange={(e) => setViewMode(e.target.value)}
          >
            <MenuItem value="editable">Editable</MenuItem>
            <MenuItem value="readonly">Solo lectura</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {
        viewMode === 'editable' ? (
          <OperationalPlanningTable
            projectId={selectedProjectId}
            onProjectIdChange={setSelectedProjectId}
          />
        ) : (
          <OperationalPlanningReadOnlyTable 
            projectId={selectedProjectId}
            onProjectIdChange={setSelectedProjectId}
          />
        )
      }

      {!selectedProjectId && (
        <Typography
          variant="h6"
          color="textSecondary"
          sx={{ mt: 2, textAlign: "center" }}
        >
          Seleccione un proyecto para visualizar la planificación.
        </Typography>
      )}
    </Container>
  );
};

export default OperationalPlanningDashboardPage;
