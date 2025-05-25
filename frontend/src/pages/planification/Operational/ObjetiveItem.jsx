import { useState } from 'react';
import {
  Typography,
  Box,
  IconButton,
  Tooltip
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit'; // para crear
import EditViewObjectiveModal from './EditViewObjetiveModal';

const ObjectiveItem = ({ value, onUpdate, onDelete }) => {
  const [modalOpen, setModalOpen] = useState(false);

  const handleSave = (newText) => {
    onUpdate(newText);
  };

  const hasObjective = Boolean(value?.trim());

  return (
    <>
      <Box
        sx={{
          padding: 1,
          borderRadius: 1,
          backgroundColor: 'white',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: '100%',
          textAlign: 'left',
          justifyContent: 'space-between',
          boxShadow: 3,
          gap: 1,
        }}
      >
        {hasObjective ? (
          <Box
            sx={{
              padding: '4px',
              backgroundColor: '#f5f5f5',
              borderRadius: 1,
              overflowWrap: 'break-word',
              wordBreak: 'normal',
              width: '100%',
              whiteSpace: 'normal',
              overflowY: 'auto'
            }}
          >
            {value}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, color: 'orange', fontWeight: 'bold' }}>
            <InfoOutlinedIcon fontSize="small" />
            <Typography variant="body2">No se ha declarado un objetivo</Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
          {!hasObjective ? (
            <Tooltip title="Crear objetivo">
              <IconButton size="small" onClick={() => setModalOpen(true)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : (
            <>
              <Tooltip title="Ver objetivo">
                <IconButton size="small" onClick={() => setModalOpen(true)}>
                  <VisibilityIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Borrar">
                <IconButton size="small" onClick={onDelete}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      </Box>

      <EditViewObjectiveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        value={value}
        onSave={handleSave}
      />
    </>
  );
};

export default ObjectiveItem;
