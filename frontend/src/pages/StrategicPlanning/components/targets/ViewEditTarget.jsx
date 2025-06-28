import React, { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  List,
  ListItem,
  Divider,
  IconButton,
  TextField,
  Button,
  Snackbar,
  Alert,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { useConfirm } from "material-ui-confirm";


const ViewEditTarget = ({ open, onClose, target, onSave }) => {
  const confirm = useConfirm();
  const [editedTarget, setEditedTarget] = useState(target);
  const [isSaving, setIsSaving] = useState(false);
  const [editingIndicatorIndex, setEditingIndicatorIndex] = useState(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");  
  const [alertOpen, setAlertOpen] = useState(false);  

  useEffect(() => {
    setEditedTarget(target);
    setIsEditingTitle(false);
    setEditingIndicatorIndex(null);
  }, [target]);

  const handleEditTitle = (e) => {
    setEditedTarget({ ...editedTarget, objectiveTitle: e.target.value });
  };

  const handleEditIndicator = (index, field, value) => {
    const updatedIndicators = [...editedTarget.indicators];
    updatedIndicators[index] = { ...updatedIndicators[index], [field]: value };
    setEditedTarget({ ...editedTarget, indicators: updatedIndicators });
  };

  const handleToggleEditIndicator = (index) => {
    setEditingIndicatorIndex(editingIndicatorIndex === index ? null : index);
    setIsEditing(true);
  };

  const handleDeleteIndicator = (index) => {
    confirm({
      title: "Borrar indicador",
      description: `¿Está seguro que desea borrar el indicador ${index + 1}?`,
      confirmationText: "Sí, borrar",
      cancellationText: "No",
    })
      .then((result) => {
        if (result.confirmed) {
          const updatedIndicators = editedTarget.indicators.filter((_, i) => i !== index);
          setEditedTarget({ ...editedTarget, indicators: updatedIndicators });

          if (editingIndicatorIndex === index || index >= updatedIndicators.length) {
            setEditingIndicatorIndex(null);
          }
        }
      })
      .catch(() => {});
  };

  const handleAddIndicator = () => {
    const newIndicator = { amount: "", concept: "" };
    setEditedTarget({
      ...editedTarget,
      indicators: [...editedTarget.indicators, newIndicator],
    });

    setEditingIndicatorIndex(null);
  };

  const handleSave = () => {
    const { objectiveTitle, indicators } = editedTarget;
    if (
      !objectiveTitle.trim() ||
      indicators.some(
        (indicator) => !indicator.amount.trim() || !indicator.concept.trim()
      )
    ) {
      setAlertMessage("Todos los campos deben estar completos y no pueden contener solo espacios en blanco.");
      setAlertOpen(true);  
      return;
    }

    setIsSaving(true);
    onSave(editedTarget);
    setIsSaving(false);
    onClose();
  };

  const handleToggleEditTitle = () => {
    setIsEditingTitle(!isEditingTitle);
    setIsEditing(true);
  };

  const isAnyFieldBeingEdited = isEditingTitle || editingIndicatorIndex !== null;

  const handleAlertClose = () => {
    setAlertOpen(false);  
  };

  return (
    <>
      <Modal
        open={open}
        onClose={(e, reason) => {
          if (reason === "backdropClick") return;
        }}
        disableBackdropClick
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            maxHeight: "80vh",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <IconButton
            onClick={onClose}
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              color: "grey.600",
            }}
          >
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" mb={2}>
            Detalles del Objetivo
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Título del Objetivo:
            </Typography>
            <TextField
              fullWidth
              value={editedTarget.objectiveTitle}
              onChange={handleEditTitle}
              variant="outlined"
              size="small"
              margin="normal"
              disabled={!isEditingTitle}
            />
            <IconButton onClick={handleToggleEditTitle} size="small">
              {isEditingTitle ? <CheckIcon /> : <EditIcon />}
            </IconButton>
          </Box>

          <Divider sx={{ mb: 2 }} />

          <Typography variant="subtitle1" fontWeight={600}>
            Indicadores:
            <IconButton onClick={handleAddIndicator} size="small" sx={{ ml: 1 }}>
              <AddIcon />
            </IconButton>
          </Typography>

          <Box sx={{ maxHeight: "300px", overflowY: "auto", padding: 1 }}>
            {editedTarget.indicators?.length > 0 ? (
              <List dense>
                {editedTarget.indicators.map((indicator, index) => (
                  <ListItem
                    key={index}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 2,
                      borderBottom: "1px solid #e0e0e0",
                      padding: 1,
                      borderRadius: 1,
                      "&:hover": { backgroundColor: "#f5f5f5" },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600} marginRight={1}>
                      {index + 1 + "."}
                    </Typography>
                    <Box sx={{ display: "flex", width: "100%", alignItems: "center" }}>
                      <Box sx={{ display: "flex", flexDirection: "column", width: "45%" , marginRight: 1}}>
                        <TextField
                          label="Cantidad"
                          variant="outlined"
                          size="small"
                          value={indicator.amount}
                          onChange={(e) => {
                            const newValue = e.target.value;
                            if (/^\d*$/.test(newValue)) {
                              handleEditIndicator(index, "amount", newValue);
                            }
                          }}
                          sx={{ mb: 1 }}
                          disabled={editingIndicatorIndex !== index}
                        />
                      </Box>

                      <Box sx={{ display: "flex", flexDirection: "column", width: "45%" }}>
                        <TextField
                          label="Concepto"
                          variant="outlined"
                          size="small"
                          value={indicator.concept}
                          onChange={(e) =>
                            handleEditIndicator(index, "concept", e.target.value)
                          }
                          sx={{ mb: 1 }}
                          disabled={editingIndicatorIndex !== index}
                        />
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <IconButton onClick={() => handleToggleEditIndicator(index)} size="small">
                          {editingIndicatorIndex === index ? <CheckIcon /> : <EditIcon />}
                        </IconButton>
                        <IconButton onClick={() => handleDeleteIndicator(index)} size="small">
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" textAlign="center">
                No se han creado indicadores.
              </Typography>
            )}
          </Box>

          <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
            <Button variant="contained" onClick={handleSave} disabled={isSaving || isAnyFieldBeingEdited}>
              {isSaving ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </Box>
        </Box>
      </Modal>

      <Snackbar
        open={alertOpen}
        autoHideDuration={3000}
        onClose={handleAlertClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={handleAlertClose} severity="warning" sx={{ width: "100%" }}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ViewEditTarget;
