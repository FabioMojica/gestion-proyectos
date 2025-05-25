import React, { useEffect, useState, useRef } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';

const EditProjectModal = ({ open, onClose, project, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isValid, setIsValid] = useState(false);
  const originalProject = useRef({});

  useEffect(() => {
    if (project) {
      const initialName = project.projectName || '';
      const initialDesc = project.projectDescription || '';
      setName(initialName);
      setDescription(initialDesc);
      originalProject.current = {
        projectName: initialName,
        projectDescription: initialDesc
      };
    }
  }, [project]);

  useEffect(() => {
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    setIsValid(trimmedName.length > 0 && trimmedDesc.length > 0);
  }, [name, description]);

  const handleSave = () => {
    const cleanedName = name.trimStart().replace(/\s+$/, '');
    const cleanedDesc = description.trimStart().replace(/\s+$/, '');
    if (cleanedName && cleanedDesc) {
      onSave({ ...project, projectName: cleanedName, projectDescription: cleanedDesc });
      onClose();
    }
  };

  const handleCancel = () => {
    setName(originalProject.current.projectName);
    setDescription(originalProject.current.projectDescription);
    onClose();
  };

  return (
    <Modal 
      open={open} 
      onClose={(e, reason) => {
        if (reason !== 'backdropClick') onClose();
      }}
    >
      <Box sx={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 450, bgcolor: 'background.paper',
        borderRadius: 2, boxShadow: 24, p: 4
      }}>
        <Typography variant="h6" gutterBottom>
          Editar Proyecto
        </Typography>
        <TextField
          fullWidth
          label="Nombre del Proyecto"
          value={name}
          onChange={(e) => setName(e.target.value || '')}
          variant="outlined"
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Descripción del Proyecto"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          variant="outlined"
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
          <Button onClick={handleCancel} color="secondary">Cancelar</Button>
          <Button onClick={handleSave} disabled={!isValid} variant="contained">
            Guardar Cambios
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default EditProjectModal;
