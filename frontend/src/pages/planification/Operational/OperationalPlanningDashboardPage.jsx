import { useState } from "react";
import {
  Container,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import OperationalPlanningTable from "./OperationalPlannigTable";

const OperationalPlanningDashboardPage = () => {
  const [selectedProject, setSelectedProject] = useState("");

  return (
    <Container maxWidth={false} sx={{padding: 1}}>      
      <OperationalPlanningTable />
    </Container>
  );
};

export default OperationalPlanningDashboardPage;
