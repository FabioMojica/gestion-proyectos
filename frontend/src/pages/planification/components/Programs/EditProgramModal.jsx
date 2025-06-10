import React, { useEffect, useState, useRef } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';

const EditProgramModal = ({ open, onClose, program, onSave }) => {
  const [text, setText] = useState('');
  const [isValid, setIsValid] = useState(false);
  const originalText = useRef('');

  useEffect(() => {
    if (program) {
      const initial = program.programDescription || '';
      setText(initial);
      originalText.current = initial;
    }
  }, [program]);

  useEffect(() => { 
    const trimmed = text.trim();
    setIsValid(trimmed.length > 0);
  }, [text]);

  const handleSave = () => {
    const cleanedText = text.trimStart().replace(/\s+$/, ''); 
    if (cleanedText.length > 0) {
      onSave({ ...program, programDescription: cleanedText });
      onClose();
    }
  };

  const handleCancel = () => {
    setText(originalText.current); 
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
        width: 400, bgcolor: 'background.paper',
        borderRadius: 2, boxShadow: 24, p: 4
      }}>
        <Typography variant="h6" gutterBottom>
          Editar Programa
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Texto del Programa"
          value={text}
          onChange={(e) => setText(e.target.value)}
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

export default EditProgramModal;
