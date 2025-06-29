import React, { useState } from 'react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import EditProgramModal from './EditProgramModal';
import DeleteProgramModal from './DeleteProgramModal';

const ProgramItem = ({ program, index, onClick, onDelete, onView, onEdit, isSelected }) => {
  if (!program) return null; 
  const [showViewProgram, setShowViewProgram] = useState(false);
  const [showDeleteProgram, setShowDeleteProgram] = useState(false);


  const handleViewProgram = () => {
    setShowViewProgram(true);
    onView?.();
  };
  
  const handleViewDeleteProgram = () => {
    setShowDeleteProgram(true);
  }

  const handleCloseViewProgram = () => {
    setShowViewProgram(false);
  };

  const handleSaveChangesProgram = (editedProgram) => {
    onEdit(editedProgram);
    handleCloseViewProgram();
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 1,
        '&:hover': { backgroundColor: '#e5e5e5' },
        border: isSelected ? '2px solid #90caf9' : '1px solid #e0e0e0', 
        borderRadius: 1,
        marginBottom: 1,
        cursor: 'pointer',
        boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
      }}
      onClick={onClick}
    >
      {/* Texto del programa */}
      <Box sx={{ marginBottom: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>Programa {index}:</Typography>
        <Box
          sx={{
            padding: '4px',
            backgroundColor: '#f5f5f5',
            borderRadius: 1,
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            WebkitLineClamp: 2,
          }}
        >
          {program.programDescription}
        </Box>
      </Box>

      {/* Botones */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
        <Tooltip title='Ver o editar programa'>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleViewProgram();
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title='Eliminar programa'>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      
      <EditProgramModal
        open={showViewProgram}
        onClose={handleCloseViewProgram}
        program={program}
        onSave={handleSaveChangesProgram}
      />
    </Box>
  );
};

export default ProgramItem;
