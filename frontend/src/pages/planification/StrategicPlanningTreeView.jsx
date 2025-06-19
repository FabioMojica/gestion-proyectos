import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';

const StrategicPlanningTreeView = ({ data, year }) => {
  if (!data) {
    return (
      <Typography sx={{ textAlign: "center" }} variant="body2" color="textSecondary">
        No hay datos de planificación estratégica disponibles.
      </Typography>
    );
  }

  const renderProjects = (projects) => (
    projects.map(project => (
      <Box key={project.id} sx={{ position: 'relative', pl: 3, mt: 1 }}>
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 10,
          width: '2px',
          height: '100%',
          backgroundColor: '#ccc'
        }} />
        <Typography variant="body2" sx={{ pl: 2 }}>
          📁 <strong>Proyecto:</strong> {project.name}
        </Typography>
      </Box>
    ))
  );

  const renderProgramas = (programas) => (
    programas.map(programa => (
      <Box key={programa.id} sx={{ position: 'relative', pl: 3, mt: 2 }}>
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 10,
          width: '2px',
          height: '100%',
          backgroundColor: '#bbb'
        }} />
        <Typography variant="subtitle1" sx={{ pl: 2, fontWeight: 'bold' }}>
          📋 Programa: {programa.name}
        </Typography>
        {programa.operationalProjects && renderProjects(programa.operationalProjects)}
      </Box>
    ))
  );

  const renderObjetivos = (objetivos) => (
    objetivos.map(objetivo => (
      <Box key={objetivo.id} sx={{ position: 'relative', pl: 2, mt: 3 }}>
        <Box sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '2px',
          height: '100%',
          backgroundColor: '#999'
        }} />
        <Typography variant="h6" sx={{ pl: 2 }}>
          🎯 Objetivo: {objetivo.objectiveTitle}
        </Typography>
        <Box sx={{ pl: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mt: 1 }}>🔍 Indicadores:</Typography>
          {objetivo.indicators.map(ind => (
            <Typography key={ind.id} variant="body2" sx={{ ml: 2 }}>
              - <strong>Cantidad:</strong> {ind.amount} | <strong>Concepto:</strong> {ind.concept}
            </Typography>
          ))}
        </Box>
        {objetivo.programs && renderProgramas(objetivo.programs)}
      </Box>
    ))
  );

  return (
    <Box sx={{ padding: 3 }}>
      <Paper sx={{ padding: 3, boxShadow: 4, borderRadius: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, textAlign: 'center' }}>
          🌟 Planificación Estratégica {year && `(${year})`} 🌟
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {/* Misión */}
        {data?.mission && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              🚀 Misión:
            </Typography>
            <Typography variant="body1" sx={{ ml: 2 }}>
              {data.mission}
            </Typography>
          </Box>
        )}

        {/* Objetivos */}
        {data?.objectives && data.objectives.length > 0 ? (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
              🎯 Objetivos:
            </Typography>
            {renderObjetivos(data.objectives)}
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