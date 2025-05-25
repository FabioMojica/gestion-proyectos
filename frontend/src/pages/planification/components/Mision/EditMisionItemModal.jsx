import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';

const EditMisionItemModal = ({ open, onClose, onSave, initialText }) => {
  const [text, setText] = useState(initialText);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  const handleChange = (event) => {
    setText(event.target.value);
  };

  const handleSave = () => {
    if (text.trim() && !/^\s+[a-zA-Z]/.test(text)) {
      onSave(text);
      onClose(); 
    }
  };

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
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">Cancelar</Button>
        <Button onClick={handleSave} color="primary" disabled={!text.trim() || /^\s+[a-zA-Z]/.test(text)}>
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMisionItemModal;
