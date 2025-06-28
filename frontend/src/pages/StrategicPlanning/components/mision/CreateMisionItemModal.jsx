import React, { useState, useEffect } from "react";
import { Modal, Box, Typography, TextField, Button } from "@mui/material";
import useKeyboardShortcuts from "../../../../hooks/useKeyBoardShortcuts";

const MAX_LENGTH = 3000;

const CreateMisionItemModal = ({ open, onClose, onSave }) => {
  const [misionText, setMisionText] = useState("");
  const [charsLeft, setCharsLeft] = useState(MAX_LENGTH);

  useEffect(() => {
    if (!open) {
      setMisionText("");
      setCharsLeft(MAX_LENGTH);
    }
  }, [open]);

  const handleSave = () => {
    if (misionText.trim()) {
      onSave(misionText.trim());
      onClose();
    }
  };

  const handleChange = (e) => {
    const text = e.target.value;
    if (text.length <= MAX_LENGTH) {
      setMisionText(text);
      setCharsLeft(MAX_LENGTH - text.length);
    }
  };

  useKeyboardShortcuts({
    enabled: open,
    onEnter: handleSave,
    onEscape: onClose,
  });

  return (
    <Modal
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
    >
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
          onChange={handleChange}
        />
        <Typography
          variant="caption"
          color={charsLeft === 0 ? "error" : "textSecondary"}
          sx={{ mt: 0.5 }}
        >
           Caracteres: {misionText.length} / {MAX_LENGTH}
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          <Button onClick={onClose} sx={{ mr: 1 }}>
            Cancelar
          </Button>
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
