import React from 'react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ObjectiveItem from './ObjectiveItem';

const ObjectivesColumn = ({
  objectives = [],
  selectedObjectiveId,
  onSelectObjective,
  onEditObjective,
  onDeleteObjective,
  onCreateObjective,
}) => {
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
        <Typography variant="h6">Objetivos</Typography>
        <Tooltip title="Agregar objetivo">
          <IconButton onClick={onCreateObjective} size="small" color="primary">
            <AddIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {objectives.length === 0 ? (
        <Typography variant="body2" color="textSecondary">
          No hay objetivos creados.
        </Typography>
      ) : (
        objectives.map((obj) => (
          <ObjectiveItem
            key={obj.id}
            objective={obj}
            isSelected={selectedObjectiveId === obj.id}
            onClick={() => onSelectObjective(obj.id)}
            onEdit={(edited) => onEditObjective(obj.id, edited)}
            onDelete={() => onDeleteObjective(obj.id)}
          />
        ))
      )}
    </Box>
  );
};

export default ObjectivesColumn;
