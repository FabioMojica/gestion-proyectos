import React from 'react';
import { Box, Typography, Tooltip, IconButton, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MisionItem from './MisionItem';

const MisionColumn = ({ mission, onEdit, onDelete, onCreate, isSelected, onSelect }) => {
  return (
    <Box
      sx={{
        width: 300,
        minWidth: 300,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f9f9f9',
        padding: 2,
        borderRadius: 2,
        boxShadow: 3,
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Box sx={{display: 'flex', justifyContent: 'space-between', mb: 1.5}}>
          <Typography variant="h6">Misión</Typography>
          {!mission && (
            <Tooltip title="Agregar misión">
              <IconButton onClick={onCreate} size="small" color="primary">
                <AddIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
        <Divider sx={{ marginBottom: 5.9 }} />
        <Divider sx={{ marginBottom: 1 }} />
      </Box>

      {mission ? (
        <MisionItem
          text={mission}
          onEdit={onEdit}
          onDelete={onDelete}
          isSelected={isSelected}
          onSelect={onSelect}
        />
      ) : (
        <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center', marginTop: 5}}>
          No se ha definido una misión.
        </Typography>
      )}
    </Box>
  );
};

export default MisionColumn;
