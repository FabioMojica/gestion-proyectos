import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  FormControlLabel,
  Checkbox,
  Typography,
  Divider,
  Backdrop,
  CircularProgress,
} from "@mui/material";


const ExportGitHubChartsModal = ({ open, onClose, sections }) => {
  const initialSelectedCharts = {};
  sections.forEach((sec) => {
    initialSelectedCharts[sec.title] = sec.charts.map(() => false);
  });

  const [selectedCharts, setSelectedCharts] = useState(initialSelectedCharts);
  const [allChartsSelected, setAllChartsSelected] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const reset = {};
    sections.forEach((sec) => {
      reset[sec.title] = sec.charts.map(() => false);
    });
    setSelectedCharts(reset);
    setAllChartsSelected(false);
  }, [open, sections]);

  const handleChartChange = (secTitle, chartIdx) => {
    const updated = { ...selectedCharts };
    updated[secTitle][chartIdx] = !updated[secTitle][chartIdx];

    const allSelected = Object.values(updated).every((arr) =>
      arr.every((v) => v)
    );
    setAllChartsSelected(allSelected);
    setSelectedCharts(updated);
  };

  const handleSelectAll = () => {
    const newValue = !allChartsSelected;
    const updated = {};
    sections.forEach((sec) => {
      updated[sec.title] = sec.charts.map(() => newValue);
    });
    setAllChartsSelected(newValue);
    setSelectedCharts(updated);
  };

  const anyChartSelected = Object.values(selectedCharts).some((arr) =>
    arr.some((v) => v)
  );

  const onlyTablesSelected = sections.every((sec) =>
    sec.charts.every((c, idx) =>
      c.title.toLowerCase().includes("tabla")
        ? selectedCharts[sec.title]?.[idx] || false
        : !selectedCharts[sec.title]?.[idx]
    )
  );

  return (
    <>
      <Backdrop open={exporting} sx={{ zIndex: 9999, color: "#fff" }}>
        <CircularProgress color="inherit" />
        <Typography sx={{ ml: 2 }}>Generando exportación...</Typography>
      </Backdrop>

      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>Exportar Dashboard</DialogTitle>
        <DialogContent sx={{ display: "flex", gap: 2, height: 400 }}>
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              borderRight: "1px solid #ccc",
              pr: 2,
            }}
          >
            <FormControlLabel
              control={<Checkbox checked={allChartsSelected} onChange={handleSelectAll} />}
              label="Seleccionar todas las gráficas"
            />
            <Divider sx={{ my: 1 }} />
            {sections.map((sec, sIdx) => (
              <Box key={sIdx} sx={{ mb: 2 }}>
                <Typography variant="h5">{sec.title}</Typography>
                {sec.charts.map((chart, cIdx) => (
                  <FormControlLabel
                    key={cIdx}
                    control={
                      <Checkbox
                        checked={selectedCharts[sec.title]?.[cIdx] || false}
                        onChange={() => handleChartChange(sec.title, cIdx)}
                      />
                    }
                    label={chart.title}
                  />
                ))}
              </Box>
            ))}
          </Box>

          <Box sx={{ width: 200, pl: 2 }}>
            <Typography variant="subtitle1">Opciones de exportación</Typography>
            <Divider sx={{ my: 1 }} />
            <Button
              variant="contained"
              sx={{ mb: 1 }}
              fullWidth
              disabled={!anyChartSelected && !onlyTablesSelected}
              
            >
              Exportar PDF
            </Button>
            <Button
              variant="contained"
              fullWidth
              disabled={!onlyTablesSelected}
              
            >
              Exportar XLS
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={exporting}>Cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ExportGitHubChartsModal;