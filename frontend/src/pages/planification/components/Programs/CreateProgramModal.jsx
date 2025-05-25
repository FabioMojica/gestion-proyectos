import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button } from '@mui/material';

const CreateProgramModal = ({ open, onClose, onSave }) => {
  const [programText, setProgramText] = useState('');
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    // Validación para asegurarse que no sea solo espacios en blanco o esté vacío
    const trimmedText = programText.trim();
    setIsValid(trimmedText.length > 0);
  }, [programText]);

  const handleSave = () => {
    if (isValid) {
      // Guardamos el texto sin espacios innecesarios
      onSave(programText.trim());
      setProgramText('');
      onClose();
    }
  };

  const handleClose = () => {
    onClose();
    setProgramText('');
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Crear Nuevo Programa</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          multiline
          rows={4}
          autoFocus
          label="Texto del Programa"
          value={programText}
          onChange={(e) => setProgramText(e.target.value)}
          variant="outlined"
          margin="normal"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="secondary">Cancelar</Button>
        <Button onClick={handleSave} disabled={!isValid} variant="contained">
          Guardar Programa
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateProgramModal;
