import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Container, Typography } from "@mui/material";
import OperationalPlanningTable from "./OperationalPlannigTable";

const OperationalPlanningDashboardPage = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [selectedProjectId, setSelectedProjectId] = useState(id || "");

  useEffect(() => {
    if (selectedProjectId) {
      navigate(`/planificacion/operativa/${selectedProjectId}`);
    } else {
      navigate(`/planificacion/operativa`); 
    }
  }, [selectedProjectId, navigate]);

  return (
    <Container maxWidth={false} sx={{ padding: 1 }}>
      <OperationalPlanningTable 
        projectId={selectedProjectId} 
        onProjectIdChange={setSelectedProjectId} 
      />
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
