import React from 'react';
import { Box, Typography, Tooltip, IconButton } from '@mui/material';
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Misión</Typography>

        {!mission && (
          <Tooltip title="Agregar misión">
            <IconButton onClick={onCreate} size="small" color="primary">
              <AddIcon />
            </IconButton>
          </Tooltip>
        )}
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
        <Typography variant="body2" color="textSecondary">
          No se ha definido una misión.
        </Typography>
      )}
    </Box>
  );
};

export default MisionColumn;
