import React, { useState } from "react";
import { Modal, Box, Typography, Button, TextField, MenuItem, Select, InputLabel, FormControl } from "@mui/material";

import { useReport } from "../contexts/ReportContext";
import { useToast } from "../contexts/ToastContext";

const style = {
  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
  width: 400, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 24, p: 4
};

const AddToReportModal = ({ open, onClose, item }) => {
  const { reports, addToReport, createReport } = useReport();
  const [selectedReport, setSelectedReport] = useState("");
  const [newReportTitle, setNewReportTitle] = useState("");
  const addToast = useToast();

  const handleAdd = () => {
    try {
      let reportId = selectedReport;
      if (!reportId && newReportTitle) {
        reportId = createReport(newReportTitle);
      }
      if (!reportId) {
        addToast({ type: "error", message: "Selecciona un reporte o crea uno nuevo" });
        return;
      }
      addToReport(reportId, item);
      addToast({ type: "success", message: "Item añadido al reporte" });
      onClose();
    } catch (err) {
      console.error(err);
      addToast({ type: "error", message: "Error al añadir al reporte" });
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Typography variant="h6" mb={2}>Añadir a reporte</Typography>
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Reporte existente</InputLabel>
          <Select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            label="Reporte existente"
          >
            {reports.map(r => (
              <MenuItem key={r.id} value={r.id}>{r.title}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          fullWidth
          label="Crear nuevo reporte"
          value={newReportTitle} 
          onChange={(e) => setNewReportTitle(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Box display="flex" justifyContent="flex-end" gap={1}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="contained" onClick={handleAdd}>Añadir</Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddToReportModal;
