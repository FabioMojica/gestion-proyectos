import { useState, useEffect } from "react";
import { MenuItem, Select, FormControl, InputLabel, Box, Typography, Container, Tooltip, IconButton } from "@mui/material";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteStrategicPlanDialog from "./DeleteStrategicPlanDialog";
import StrategicPlanningColumnsView from "./StrategicPlanningColumnsView";
import StrategicPlanningTreeView from "./StrategicPlanningTreeView";
import { getAllStrategicPlans, getStrategicPlanByYear } from "../../api/strategicPlans";
import AddIcon from '@mui/icons-material/Add';
import { useToast } from "../../contexts/ToastContext";
import { useAuth } from "../../contexts/AuthProvider";
import { normalizePlanData } from "../../utils/normalizePlanData";
import { useNavigate, useParams } from "react-router-dom";

const StrategicPlanningDashboardPage = () => {
  const { year } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentYear = new Date().getFullYear();
  const initialYear = year ? parseInt(year, 10) : currentYear;
  const [selectedYear, setSelectedYear] = useState(initialYear);

  const addToast = useToast();
  // const currentYear = new Date().getFullYear();
  // const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedView, setSelectedView] = useState("Columna");
  const [allPlans, setAllPlans] = useState([]);
  const [showColumnsView, setShowColumnsView] = useState(false);
  const [planData, setPlanData] = useState(null);
  const [isChildDirty, setIsChildDirty] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (user?.role === "coordinator") {
      setSelectedView("Documento");
    }
  }, [user]);

  useEffect(() => {
    const fetchAllPlans = async () => {
      try {
        const res = await getAllStrategicPlans();
        setAllPlans(res);
      } catch (error) {
        addToast({ type: 'error', message: 'Error obteniendo planes estratégicos.' });
        console.error("Error fetching all plans:", error);
      }
    };
    fetchAllPlans();
  }, []);

  const handleViewChange = async (event) => {
    if (user?.role !== "admin") return;

    const confirmed = await confirmIfUnsavedChanges();
    if (!confirmed) return;

    setIsChildDirty(false);
    setSelectedView(event.target.value);
  };

  const handleYearChange = async (event) => {
    const confirmed = await confirmIfUnsavedChanges();
    if (!confirmed) return;

    setIsChildDirty(false);

    const newYear = event.target.value;
    setSelectedYear(newYear);
    setPlanData(null);
    setShowColumnsView(false);
    navigate(`/planificacion/estrategica/${newYear}`, { replace: true });
  };

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await getStrategicPlanByYear(selectedYear);
        console.log(res);
        setShowColumnsView(true);
        setPlanData(normalizePlanData(res));
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setShowColumnsView(false);
          setPlanData(null);
        } else {
          addToast({ type: 'error', message: `Error desconocido obteniendo el plan estratégico del año ${selectedYear}` });
          console.error("Error obteniendo plan por año:", error);
        }
      }
    };
    fetchPlan();
  }, [selectedYear, selectedView]);


  const onChangeToColumnsView = () => {
    setShowColumnsView(true);
    setSelectedView("Columna");
  };

  const confirmIfUnsavedChanges = async () => {
    if (!isChildDirty) return true;
    return window.confirm("Tienes cambios sin guardar. ¿Deseas descartarlos?");
  };

  return (
    <Container maxWidth={false} sx={{ paddingTop: 3, position: 'relative' }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 1, my: 3 }}>
        {(planData && selectedView === "Columna" && user.role === 'admin') && (
          <Tooltip title={`Borrar el plan estratégico del año ${selectedYear}`}>
            <IconButton
              color="error"
              onClick={() => setDeleteDialogOpen(true)}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                zIndex: 10,
                backgroundColor: '#fff',
                boxShadow: 3,
                '&:hover': {
                  backgroundColor: '#fdd',
                },
              }}
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Tooltip>
        )}

        <Typography variant="h4">Planificación Estratégica</Typography>
        <Box display="flex" gap={2} justifyContent="center">
          <FormControl sx={{ minWidth: 150 }} variant="outlined">
            <InputLabel>Seleccionar Año</InputLabel>
            <Select value={selectedYear} onChange={handleYearChange} label="Seleccionar Año" MenuProps={{
              PaperProps: {
                style: {
                  maxHeight: 300,
                },
              },
            }}>
              {Array.from({ length: (currentYear + 10) - 2020 + 1 }, (_, index) => {
                const year = 2020 + index;
                return (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          {user?.role !== "coordinator" && (
            <FormControl sx={{ minWidth: 150 }} variant="outlined">
              <InputLabel>Seleccionar Vista</InputLabel>
              <Select value={selectedView} onChange={handleViewChange} label="Seleccionar Vista">
                <MenuItem value="Columna">Columna</MenuItem>
                <MenuItem value="Documento">Documento</MenuItem>
              </Select>
            </FormControl>
          )}

          {/* <FormControl sx={{ minWidth: 150 }} variant="outlined">
            <InputLabel>Seleccionar Vista</InputLabel>
            <Select value={selectedView} onChange={handleViewChange} label="Seleccionar Vista">
              <MenuItem value="Columna">Columna</MenuItem>
              <MenuItem value="Documento">Documento</MenuItem>
            </Select>
          </FormControl> */}
        </Box>
      </Box>

      {!showColumnsView && (
        <Box sx={{ textAlign: 'center', m: 10 }}>
          <Typography variant="h6" gutterBottom>
            Año sin plan estratégico registrado
          </Typography>
          {
            (user?.role !== "coordinator") && (
              <Tooltip title="Agregar plan estratégico">
                <IconButton
                  color="primary"
                  onClick={onChangeToColumnsView}
                  sx={{ border: '1px dashed', p: 2 }}
                >
                  <AddIcon sx={{ fontSize: 40 }} />
                </IconButton>
              </Tooltip>
            )
          }
        </Box>
      )}

      {showColumnsView && selectedView && (
        <Box sx={{ border: '1px solid #ccc', borderRadius: 2 }}>
          {selectedView === "Columna" && (
            <StrategicPlanningColumnsView
              data={planData}
              year={selectedYear}
              onDirtyChange={setIsChildDirty}
            />
          )}
          {selectedView === "Documento" && (
            <StrategicPlanningTreeView data={planData} year={selectedYear} />
          )}
        </Box>
      )}

      <DeleteStrategicPlanDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        year={selectedYear}
        onDeleted={() => {
          addToast({ type: 'success', message: `Plan del año ${selectedYear} eliminado correctamente` });
          setPlanData(null);
          setShowColumnsView(false);
          setAllPlans((prev) => prev.filter(p => p.year !== selectedYear));
        }}
      />

    </Container>
  );
};

export default StrategicPlanningDashboardPage;
