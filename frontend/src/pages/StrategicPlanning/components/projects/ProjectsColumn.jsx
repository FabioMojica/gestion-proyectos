import React from 'react';
import { Box, Typography, IconButton, Tooltip, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ProjectItem from './ProjectItem';

const ProjectsColumn = ({
  objectives = [],
  selectedProgramId,
  onEditProgram,
  onUnlinkProject,
  onViewProject,
  onAddProject,
}) => {
  const selectedProgram = objectives
    .flatMap((obj) => obj.programs || [])
    .find((p) => p.id === selectedProgramId);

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

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1}}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Typography variant="h6">Proyectos</Typography>
          {selectedProgram && (
            <Tooltip title="Agregar proyecto operativo">
              <IconButton onClick={onAddProject}>
                <AddIcon fontSize="small" color="primary"/>
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider />
        <Typography variant="caption" color="text.secondary" sx={{
          display: '-webkit-box',
          overflow: 'hidden',
          WebkitBoxOrient: 'vertical',
          lineHeight: 1.5,
          height: '35px',
          whiteSpace: 'normal',
          wordBreak: 'break-word',
          WebkitLineClamp: 2,
        }}>
          {selectedProgram
            ? `Programa seleccionado: ${selectedProgram.programDescription}`
            : 'Seleccione un programa'}
        </Typography>
        <Divider sx={{ mb: 1 }} />
      </Box>

      {!selectedProgram ? (
        <Typography variant="body2" color="textSecondary" align="center" sx={{ marginTop: 5 }}>
          Selecciona un programa para ver sus proyectos.
        </Typography>
      ) : selectedProgram.operationalProjects?.length > 0 ? (
        selectedProgram.operationalProjects.map((project) => (
          <ProjectItem
            key={project.id}
            project={project}
            onDelete={() => onUnlinkProject(selectedProgram.id, project.id)}
            onEdit={(editedProject) => {
              const updatedProgram = {
                ...selectedProgram,
                operationalProjects: selectedProgram.operationalProjects.map((p) =>
                  p.id === editedProject.id ? editedProject : p
                ),
              };
              onEditProgram(updatedProgram);
            }}
            onView={() => onViewProject(project.id)}
          />
        ))
      ) : (
        <Typography variant="body2" color="gray" sx={{ ml: 1 }}>
          No hay proyectos vinculados a este programa.
        </Typography>
      )}
    </Box>
  );
};

export default ProjectsColumn;
