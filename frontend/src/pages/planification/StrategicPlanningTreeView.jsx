import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';
import mockData from './mockData';

const StrategicPlanningTreeView = () => {
  const data = mockData;

  const renderProjects = (projects) => (
    projects.map(project => (
      <Box key={project.id} sx={{ position: 'relative', pl: 3, mt: 1 }}>
        {/* Línea vertical */}
        <Box 
          sx={{
            position: 'absolute',
            top: 0,
            left: 10,
            width: '2px',
            height: '100%',
            backgroundColor: '#ccc'
          }}
        />
        <Typography variant="body2" sx={{ pl: 2 }}>
          📁 <strong>Proyecto:</strong> {project.proyectoTexto}
        </Typography>
      </Box>
    ))
  );

  const renderProgramas = (programas) => (
    programas.map(programa => (
      <Box key={programa.id} sx={{ position: 'relative', pl: 3, mt: 2 }}>
        {/* Línea vertical */}
        <Box 
          sx={{
            position: 'absolute',
            top: 0,
            left: 10,
            width: '2px',
            height: '100%',
            backgroundColor: '#bbb'
          }}
        />
        <Typography variant="subtitle1" sx={{ pl: 2, fontWeight: 'bold' }}>
          📋 Programa: {programa.programaTexto}
        </Typography>
        {programa.proyectos && renderProjects(programa.proyectos)}
      </Box>
    ))
  );

  const renderObjetivos = (objetivos) => (
    objetivos.map(objetivo => (
      <Box key={objetivo.id} sx={{ position: 'relative', pl: 2, mt: 3 }}>
        {/* Línea vertical */}
        <Box 
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '2px',
            height: '100%',
            backgroundColor: '#999'
          }}
        />
        <Typography variant="h6" sx={{ pl: 2 }}>
          🎯 Objetivo: {objetivo.objetivoTexto}
        </Typography>
        <Box sx={{ pl: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mt: 1 }}>🔍 Indicadores:</Typography>
          {objetivo.indicadores.map(ind => (
            <Typography key={ind.id} variant="body2" sx={{ ml: 2 }}>
              - {ind.texto}
            </Typography>
          ))}
        </Box>
        {objetivo.programas && renderProgramas(objetivo.programas)}
      </Box>
    ))
  );

  return (
    <Box sx={{ padding: 3 }}>
      <Paper sx={{ padding: 3, boxShadow: 4, borderRadius: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, textAlign: 'center' }}>
          🌟 Planificación Estratégica 🌟
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {/* Misión */}
        {data?.misionTexto && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              🚀 Misión:
            </Typography>
            <Typography variant="body1" sx={{ ml: 2 }}>
              {data.misionTexto}
            </Typography>
          </Box>
        )}

        {/* Objetivos con jerarquía */}
        {data?.objetivos && data.objetivos.length > 0 ? (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
              🎯 Objetivos:
            </Typography>
            {renderObjetivos(data.objetivos)}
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
