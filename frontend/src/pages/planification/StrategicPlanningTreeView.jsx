import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';

const Bullet = () => (
  <Box
    component="span"
    sx={{
      display: 'inline-block',
      width: 6,
      height: 6,
      backgroundColor: 'text.primary',
      borderRadius: '50%',
      mr: 1,
      mt: '6px',
    }}
  />
);

const StrategicPlanningTreeView = ({ data, year }) => {
  if (!data) {
    return (
      <Typography sx={{ textAlign: "center" }} variant="body2" color="textSecondary">
        No hay datos de planificación estratégica disponibles.
      </Typography>
    );
  }

  const renderProjects = (projects) =>
    projects.map((project) => (
      <Box
        key={project.id}
        sx={{
          pl: 4,
          py: 0.5,
        }}
      >
        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'start' }}>
          <Bullet />
          <strong>Proyecto:</strong>&nbsp;{project.name}
        </Typography>
      </Box>
    ));

  const renderPrograms = (programs) =>
    programs.map((program) => (
      <Box
        key={program.id}
        sx={{
          backgroundColor: '#e3f2fd',
          borderLeft: '4px solid #1976d2',
          borderRadius: 1,
          pl: 2,
          py: 1,
          mt: 2,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          <Bullet />
          Programa: {program.description}
        </Typography>
        {program.operationalProjects && renderProjects(program.operationalProjects)}
      </Box>
    ));

  const renderObjectives = (objectives) =>
    objectives.map((objective, index) => (
      <Box
        key={objective.id}
        sx={{
          backgroundColor: '#f5f5f5',
          borderLeft: '5px solid #424242',
          borderRadius: 1,
          pl: 2,
          py: 2,
          mt: 3,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          <Bullet />
          {`Objetivo ${index + 1}: ${objective.objectiveTitle}`}
        </Typography>

        {objective.indicators?.length > 0 && (
          <Box sx={{ mt: 1, pl: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
              Indicadores:
            </Typography>
            {objective.indicators.map((ind) => (
              <Typography key={ind.id} variant="body2" sx={{ display: 'flex', alignItems: 'start', ml: 2 }}>
                <Bullet />
                <strong>Cantidad:</strong>&nbsp;{ind.amount} &nbsp;|&nbsp; <strong>Concepto:</strong>&nbsp;{ind.concept}
              </Typography>
            ))}
          </Box>
        )}

        {objective.programs && renderPrograms(objective.programs)}
      </Box>
    ));

  return (
    <Box sx={{ padding: 3 }}>
      <Paper sx={{ padding: 3, boxShadow: 4, borderRadius: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, textAlign: 'center' }}>
          Planificación Estratégica {year && `(${year})`}
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {/* Misión */}
        {data?.mission && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Misión:
            </Typography>
            <Box
              sx={{
                backgroundColor: '#f0f0f0',
                borderLeft: '4px solid #616161',
                borderRadius: 1,
                px: 2,
                py: 1,
              }}
            >
              <Typography variant="body1">{data.mission}</Typography>
            </Box>
          </Box>
        )}

        {/* Objetivos */}
        {data?.objectives && data.objectives.length > 0 ? (
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Objetivos:
            </Typography>
            {renderObjectives(data.objectives)}
          </Box>
        ) : (
          <Typography variant="body2" color="textSecondary">
            No hay objetivos disponibles.
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default StrategicPlanningTreeView;
