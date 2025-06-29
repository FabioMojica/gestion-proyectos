import React, { useState, useEffect, useRef } from "react";
import { Modal, Box, Typography, Button, TextField } from "@mui/material";
import useKeyboardShortcuts from "../../../../hooks/useKeyBoardShortcuts";

import {
  sanitizeText,
  isValidSanitizedText,
  hasSanitizedChanges,
} from "../../../../utils/textSanitizer.js";

const EditMisionItemModal = ({ open, onClose, onSave, initialText = "", maxLength = 3000 }) => {
  const [text, setText] = useState(initialText);
  const [charsLeft, setCharsLeft] = useState(maxLength);

  const initialTextRef = useRef(initialText);

  useEffect(() => {
    setText(initialText);
    setCharsLeft(maxLength - (initialText ? initialText.length : 0));
    initialTextRef.current = initialText;
  }, [initialText, maxLength, open]);

  const handleChange = (event) => {
    const newText = event.target.value;
    if (newText.length <= maxLength) {
      setText(newText);
      setCharsLeft(maxLength - newText.length);
    }
  };

  const isSaveDisabled = () => {
    // Validar texto válido y que haya cambios respecto al inicial
    if (!isValidSanitizedText(text, maxLength)) return true;
    if (!hasSanitizedChanges(text, initialTextRef.current)) return true;
    return false;
  };

  const handleSave = () => {
    if (isSaveDisabled()) return;
    const cleaned = sanitizeText(text);
    onSave(cleaned);
    onClose();
  };

  useKeyboardShortcuts({
    enabled: open && !isSaveDisabled(),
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
      aria-labelledby="edit-mision-modal-title"
      aria-describedby="edit-mision-modal-description"
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 24,
          p: 4,
          outline: "none",
        }}
      >
        <Typography id="edit-mision-modal-title" variant="h6" component="h2" gutterBottom>
          Editar Misión
        </Typography>

        <TextField
          id="edit-mision-modal-description"
          fullWidth
          multiline
          rows={4}
          value={text}
          onChange={handleChange}
          placeholder="Escribe la misión aquí..."
          inputProps={{ maxLength }}
          error={!isValidSanitizedText(text, maxLength) && text.length > 0}
          helperText={
            !isValidSanitizedText(text, maxLength) && text.length > 0
              ? "Texto inválido: no uses múltiples espacios o caracteres no permitidos."
              : ""
          }
          sx={{ mb: 1 }}
        />

        <Typography
          variant="caption"
          color={charsLeft === 0 ? "error" : "textSecondary"}
          sx={{ display: "block", textAlign: "right", mb: 2 }}
        >
          Caracteres: {text.length} / {maxLength}
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button onClick={onClose} color="secondary">
            Cancelar
          </Button>
          <Button onClick={handleSave} color="primary" disabled={isSaveDisabled()}>
            Guardar
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default EditMisionItemModal;
