import React from 'react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Proyectos</Typography>

        {selectedProgram && (
          <Tooltip title="Agregar proyecto operativo">
            <IconButton onClick={onAddProject}>
              <AddIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {!selectedProgram ? (
        <Typography variant="body2" color="textSecondary" align="center">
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
