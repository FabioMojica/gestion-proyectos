import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button } from '@mui/material';

const CreateProjectModal = ({ open, onClose, onSave }) => {
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const trimmedName = projectName.trim();
    const trimmedDescription = projectDescription.trim();
    setIsValid(trimmedName.length > 0 && trimmedDescription.length > 0);
  }, [projectName, projectDescription]);

  const handleSave = () => {
    if (isValid) {
      const project = {
        projectName : projectName.trim(),
        projectDescription : projectDescription.trim()
      }
      onSave(project);
      setProjectName('');
      setProjectDescription('');
      onClose();
    }
  };

  const handleClose = () => {
    setProjectName('');
    setProjectDescription('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Crear Nuevo Proyecto</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          autoFocus
          label="Nombre del Proyecto"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          variant="outlined"
          margin="normal"
        />
      </DialogContent>
      <DialogContent>
        <TextField
          fullWidth
          label="Descripción del Proyecto"
          value={projectDescription}
          onChange={(e) => setProjectDescription(e.target.value)}
          variant="outlined"
          margin="normal"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="secondary">Cancelar</Button>
        <Button onClick={handleSave} disabled={!isValid} variant="contained">
          Guardar Proyecto
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateProjectModal;
