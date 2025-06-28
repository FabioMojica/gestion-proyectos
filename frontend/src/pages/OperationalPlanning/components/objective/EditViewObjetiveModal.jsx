import React, { useEffect, useState, useRef } from 'react';
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button,
  IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';

const EditViewObjectiveModal = ({ open, onClose, value, onSave }) => {
  const [text, setText] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const originalText = useRef('');

  useEffect(() => {
    const initial = value || '';
    setText(initial);
    originalText.current = initial;
    setIsEditing(false); // Reset al abrir
  }, [value, open]);

  useEffect(() => {
    setIsValid(text.trim().length > 0);
  }, [text]);

  const handleSave = () => {
    const cleaned = text.trimStart().replace(/\s+$/, '');
    if (cleaned.length > 0) {
      onSave(cleaned);
      onClose();
    }
  };

  const handleCancel = () => {
    setText(originalText.current);
    setIsEditing(false);
  };

  const shouldCloseOnBackdropClick = !isEditing;

  return (
    <Modal
      open={open}
      onClose={(e, reason) => {
        if (shouldCloseOnBackdropClick || reason !== 'backdropClick') {
          onClose();
        }
      }}
    >
      <Box sx={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 400, bgcolor: 'background.paper',
        borderRadius: 2, boxShadow: 24, p: 3, pt: 2
      }}>
        {/* Cierre arriba a la derecha */}
        {!isEditing && (
          <IconButton
            onClick={onClose}
            sx={{ position: 'absolute', top: 8, right: 8 }}
          >
            <CloseIcon />
          </IconButton>
        )}

        {/* Título */}
        <Typography variant="h6" sx={{ textAlign: 'center', mb: 2 }}>
          {isEditing ? 'Editar Objetivo' : 'Vista de objetivo'}
        </Typography>

        {isEditing ? (
          <>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Texto del Objetivo"
              value={text}
              onChange={(e) => setText(e.target.value)}
              variant="outlined"
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
              <Button onClick={handleCancel} color="secondary">Cancelar</Button>
              <Button onClick={handleSave} disabled={!isValid} variant="contained">
                Guardar
              </Button>
            </Box>
          </>
        ) : (
          <>
              <Typography
                variant="body1"
                sx={{
                  borderRadius: 1,
                  padding: '4px',
                  backgroundColor: '#f5f5f5',
                  whiteSpace: 'pre-line',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  mb: 3,
                  textAlign: text ? 'left' : 'center',
                  fontStyle: text ? 'normal' : 'italic',
                  color: text ? 'text.primary' : 'text.secondary',
                }}
              >
                {text || '(Sin objetivo definido)'}
              </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <IconButton onClick={() => setIsEditing(true)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Box>
          </>
        )}
      </Box>
    </Modal>
  );
};

export default EditViewObjectiveModal;
