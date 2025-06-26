import { useState, useEffect } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { getAllStrategicPlans, getStrategicPlanByYear } from "../../api/strategicPlans";
import { normalizePlanData } from "../../utils/normalizePlanData";

export const useStrategicPlanManager = ({ user, addToast }) => {
  const { year } = useParams();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const initialYear = year ? parseInt(year, 10) : currentYear;

  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [selectedView, setSelectedView] = useState(user?.role === "coordinator" ? "Documento" : "Columna");
  const [allPlans, setAllPlans] = useState([]);
  const [planData, setPlanData] = useState(null);
  const [showColumnsView, setShowColumnsView] = useState(false);
  const [isChildDirty, setIsChildDirty] = useState(false);

  const confirmIfUnsavedChanges = async () => {
    if (!isChildDirty) return true;
    return window.confirm("Tienes cambios sin guardar. ¿Deseas descartarlos?");
  };

  useEffect(() => {
    getAllStrategicPlans().then(setAllPlans).catch(() =>
      addToast({ type: 'error', message: 'Error obteniendo planes estratégicos. Inténtalo de nuevo más tarde.' })
    );
  }, []);

  useEffect(() => {
    getStrategicPlanByYear(selectedYear)
      .then((res) => {
        setShowColumnsView(true);
        setPlanData(normalizePlanData(res));
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          setShowColumnsView(false);
          setPlanData(null);
        } else {
          addToast({ type: 'error', message: `Error obteniendo plan del año ${selectedYear}` });
        }
      });
  }, [selectedYear, selectedView]);

  const handleYearChange = async (newYear) => {
    if (!await confirmIfUnsavedChanges()) return;
    setSelectedYear(newYear);
    setShowColumnsView(false);
    setPlanData(null);
    setIsChildDirty(false);
    navigate(`/planificacion/estrategica/${newYear}`, { replace: true });
  };

  const handleViewChange = async (newView) => {
    if (user?.role !== "admin") return;
    if (!await confirmIfUnsavedChanges()) return;
    setSelectedView(newView);
    setIsChildDirty(false);
  };

  return {
    selectedYear,
    selectedView,
    showColumnsView,
    planData,
    isChildDirty,
    setShowColumnsView,
    setIsChildDirty,
    handleYearChange,
    handleViewChange,
    confirmIfUnsavedChanges,
  };
};
