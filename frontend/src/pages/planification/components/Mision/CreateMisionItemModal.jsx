import React, { useState, useEffect } from "react";
import { Modal, Box, Typography, TextField, Button } from "@mui/material";

const CreateMisionItemModal = ({ open, onClose, onSave }) => {
  const [misionText, setMisionText] = useState("");

  useEffect(() => {
    if (!open) {
      setMisionText(""); 
    }
  }, [open]); 

  const handleSave = () => {
    if (misionText.trim()) {
      onSave(misionText);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 400,
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 3,
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Crear Misión
        </Typography>
        <TextField
          fullWidth
          label="Descripción de la misión"
          variant="outlined"
          multiline
          rows={4}
          value={misionText}
          onChange={(e) => setMisionText(e.target.value)}
        />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button onClick={onClose} sx={{ mr: 1 }}>Cancelar</Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSave} 
            disabled={!misionText.trim()}
          >
            Guardar
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CreateMisionItemModal;
