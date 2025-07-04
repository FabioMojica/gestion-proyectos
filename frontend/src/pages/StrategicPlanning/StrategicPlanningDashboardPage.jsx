import { useState, useEffect } from "react";
import {
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box,
  Typography,
  Container,
  Tooltip,
  IconButton,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DeleteStrategicPlanDialog from "./components/DeleteStrategicPlanDialog";

import StrategicPlanningColumnsView from "./StrategicPlanningColumnsView";
import StrategicPlanningTreeView from "./StrategicPlanningTreeView";
import { getAllStrategicPlans, getStrategicPlanByYear } from "../../api/strategicPlans";
import AddIcon from "@mui/icons-material/Add";
import { useToast } from "../../contexts/ToastContext";
import { useAuth } from "../../contexts/AuthProvider";
import { normalizePlanData } from "../../utils/normalizePlanData";
import { useNavigate, useParams } from "react-router-dom";

const StrategicPlanningDashboardPage = () => {
  const { year } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const currentYear = new Date().getFullYear();

  // Estado siempre inicializado con año actual, luego se sincroniza con param
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const addToast = useToast();
  const [selectedView, setSelectedView] = useState("Columna");
  const [allPlans, setAllPlans] = useState([]);
  const [showColumnsView, setShowColumnsView] = useState(false);
  const [planData, setPlanData] = useState(null);
  const [isChildDirty, setIsChildDirty] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Redirect a año actual si no hay param
  useEffect(() => {
    if (!year) {
      navigate(`/planificacion/estrategica/${currentYear}`, { replace: true });
    }
  }, [year, navigate, currentYear]);

  // Sincronizar selectedYear con year de params
  useEffect(() => {
    if (year) {
      setSelectedYear(parseInt(year, 10));
    }
  }, [year]);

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
        addToast({ type: "error", message: "Error obteniendo planes estratégicos. Inténtalo de nuevo más tarde." });
      }
    };
    fetchAllPlans();
  }, [addToast]);

  const handleYearChange = (event) => {
    setIsChildDirty(false);

    const newYear = event.target.value;
    setSelectedYear(newYear);
    setPlanData(null);
    setShowColumnsView(false);
    navigate(`/planificacion/estrategica/${newYear}`, { replace: true });
  };


  // useEffect(() => {
  //   if (!year) return; // Esperar redirect

  //   const fetchPlan = async () => {
  //     try {
  //       const res = await getStrategicPlanByYear(selectedYear);
  //       setShowColumnsView(true);
  //       setPlanData(normalizePlanData(res));
  //     } catch (error) {
  //       if (error.response && error.response.status === 404) {
  //         setShowColumnsView(false);
  //         setPlanData(null);
  //       } else {
  //         addToast({
  //           type: "error",
  //           message: `Error desconocido obteniendo el plan estratégico del año ${selectedYear}. Inténtalo de nuevo más tarde.`,
  //         });
  //       }
  //     }
  //   };
  //   fetchPlan();
  // }, [selectedYear, selectedView, year, addToast]);

  useEffect(() => {
    if (!year) return;

    const fetchPlan = async () => {
      try {
        setShowColumnsView(false); // <-- importante: limpiar antes de pedir
        setPlanData(null);         // <-- limpiar antes de pedir

        const res = await getStrategicPlanByYear(parseInt(year, 10));
        setPlanData(normalizePlanData(res));
        setShowColumnsView(true);
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setShowColumnsView(false);
          setPlanData(null);
        } else {
          addToast({
            type: "error",
            message: `Error desconocido obteniendo el plan estratégico del año ${year}.`,
          });
        }
      }
    };

    fetchPlan();
  }, [year, selectedView, addToast]);


  const onChangeToColumnsView = () => {
    setShowColumnsView(true);
    setSelectedView("Columna");
  };

  const handleViewChange = (event) => {
    if (user?.role !== "admin") return;

    setIsChildDirty(false);
    setSelectedView(event.target.value);
  };



  if (!year) {
    return null;
  }

  return (
    <Container maxWidth={false} sx={{ paddingTop: 3, position: "relative" }}>
      <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 1, my: 3 }}>
        {planData && selectedView === "Columna" && user.role === "admin" && (
          <Tooltip title={`Borrar el plan estratégico del año ${selectedYear}`}>
            <IconButton
              color="error"
              onClick={() => setDeleteDialogOpen(true)}
              sx={{
                position: "absolute",
                top: 16,
                right: 16,
                zIndex: 10,
                backgroundColor: "#fff",
                boxShadow: 3,
                "&:hover": {
                  backgroundColor: "#fdd",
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
            <Select
              value={selectedYear}
              onChange={handleYearChange}
              label="Seleccionar Año"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 300,
                  },
                },
              }}
            >
              {Array.from({ length: currentYear + 10 - 2020 + 1 }, (_, index) => {
                const year = 2020 + index;
                return (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          {user?.role === "admin" && (
            <FormControl sx={{ minWidth: 150 }} variant="outlined">
              <InputLabel>Seleccionar Vista</InputLabel>
              <Select value={selectedView} onChange={handleViewChange} label="Seleccionar Vista">
                <MenuItem value="Columna">Columna</MenuItem>
                <MenuItem value="Documento">Documento</MenuItem>
              </Select>
            </FormControl>
          )}
        </Box>
      </Box>

      {!showColumnsView && (
        <Box sx={{ textAlign: "center", m: 10 }}>
          <Typography variant="h6" gutterBottom>
            Año sin plan estratégico registrado
          </Typography>
          {user?.role === "admin" && selectedView === "Columna" && (
            <Tooltip title="Agregar plan estratégico">
              <IconButton color="primary" onClick={onChangeToColumnsView} sx={{ border: "1px dashed", p: 2 }}>
                <AddIcon sx={{ fontSize: 40 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )}

      {showColumnsView && selectedView && (
        <Box>
          {selectedView === "Columna" && (
            <StrategicPlanningColumnsView
              data={planData}
              year={selectedYear}
              onDirtyChange={setIsChildDirty}
              onPlanSaved={(newPlan) => {
                if (!newPlan) {
                  setPlanData(null);
                  setShowColumnsView(false);
                  setAllPlans((prev) => prev.filter((p) => p.year !== selectedYear));
                  return;
                }
                setPlanData(newPlan);
              }}
            />

          )}
          {selectedView === "Documento" && <StrategicPlanningTreeView data={planData} year={selectedYear} />}
        </Box>
      )}

      <DeleteStrategicPlanDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        year={selectedYear}
        onDeleted={() => {
          setPlanData(null);
          setShowColumnsView(false);
          setAllPlans((prev) => prev.filter((p) => p.year !== parseInt(year, 10)));
        }}
      />
    </Container>
  );
};

export default StrategicPlanningDashboardPage;
