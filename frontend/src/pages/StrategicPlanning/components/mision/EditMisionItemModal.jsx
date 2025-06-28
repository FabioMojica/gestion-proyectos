import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography } from "@mui/material";
import useKeyboardShortcuts from "../../../../hooks/useKeyBoardShortcuts";

const MAX_LENGTH = 3000;

const EditMisionItemModal = ({ open, onClose, onSave, initialText }) => {
  const [text, setText] = useState(initialText || "");
  const [charsLeft, setCharsLeft] = useState(MAX_LENGTH);

  useEffect(() => {
    setText(initialText || "");
    setCharsLeft(MAX_LENGTH - (initialText ? initialText.length : 0));
  }, [initialText, open]);

  const handleChange = (event) => {
    const newText = event.target.value;
    if (newText.length <= MAX_LENGTH) {
      setText(newText);
      setCharsLeft(MAX_LENGTH - newText.length);
    }
  };

  const handleSave = () => {
    if (text.trim() && !/^\s+[a-zA-Z]/.test(text)) {
      onSave(text.trim());
      onClose();
    }
  };

  useKeyboardShortcuts({
    enabled: open,
    onEnter: handleSave,
    onEscape: onClose,
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Editar Misión</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          multiline
          rows={4}
          value={text}
          onChange={handleChange}
          placeholder="Escribe la misión aquí..."
          inputProps={{ maxLength: MAX_LENGTH }}
        />
        <Typography
          variant="caption"
          color={charsLeft === 0 ? "error" : "textSecondary"}
          sx={{ mt: 0.5, display: "block", textAlign: "right" }}
        >
          Caracteres: {text.length} / {MAX_LENGTH}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancelar
        </Button>
        <Button
          onClick={handleSave}
          color="primary"
          disabled={!text.trim() || /^\s+[a-zA-Z]/.test(text)}
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMisionItemModal;
