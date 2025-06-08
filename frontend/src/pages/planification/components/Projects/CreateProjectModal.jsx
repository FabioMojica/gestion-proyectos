// import React, { useState, useEffect } from 'react';
// import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button } from '@mui/material';

// const CreateProjectModal = ({ open, onClose, onSave }) => {
//   const [projectName, setProjectName] = useState('');
//   const [projectDescription, setProjectDescription] = useState('');
//   const [isValid, setIsValid] = useState(false);

//   useEffect(() => {
//     const trimmedName = projectName.trim();
//     const trimmedDescription = projectDescription.trim();
//     setIsValid(trimmedName.length > 0 && trimmedDescription.length > 0);
//   }, [projectName, projectDescription]);

//   const handleSave = () => {
//     if (isValid) {
//       const project = {
//         projectName : projectName.trim(),
//         projectDescription : projectDescription.trim()
//       }
//       onSave(project);
//       setProjectName('');
//       setProjectDescription('');
//       onClose();
//     }
//   };

//   const handleClose = () => {
//     setProjectName('');
//     setProjectDescription('');
//     onClose();
//   };

//   return (
//     <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
//       <DialogTitle>Crear Nuevo Proyecto</DialogTitle>
//       <DialogContent>
//         <TextField
//           fullWidth
//           autoFocus
//           label="Nombre del Proyecto"
//           value={projectName}
//           onChange={(e) => setProjectName(e.target.value)}
//           variant="outlined"
//           margin="normal"
//         />
//       </DialogContent>
//       <DialogContent>
//         <TextField
//           fullWidth
//           label="Descripción del Proyecto"
//           value={projectDescription}
//           onChange={(e) => setProjectDescription(e.target.value)}
//           variant="outlined"
//           margin="normal"
//         />
//       </DialogContent>
//       <DialogActions>
//         <Button onClick={handleClose} color="secondary">Cancelar</Button>
//         <Button onClick={handleSave} disabled={!isValid} variant="contained">
//           Guardar Proyecto
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// };

// export default CreateProjectModal;

import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, MenuItem, Select, InputLabel, FormControl, Box, Typography
} from '@mui/material';
import { fetchAllOperationalProjects } from "../../../../api/operationalProjects.js";
import RenderAvatar from '../../../../generalcomponents/RenderAvatar.jsx';

const CreateProjectModal = ({ open, onClose, onSave }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadProjects();
    }
  }, [open]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await fetchAllOperationalProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error al cargar proyectos operativos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const selectedProject = projects.find(p => p.id === Number(selectedProjectId));
    if (selectedProject) {
      onSave(selectedProject);
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedProjectId('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Seleccionar Proyecto Operativo</DialogTitle>
      <DialogContent>
        <FormControl fullWidth margin="normal">
          <InputLabel id="select-project-label">Proyecto Operativo</InputLabel>
          <Select
            label="Proyecto Operativo"
            labelId="select-project-label"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            disabled={loading}
          >
            {projects.map(project => (
              <MenuItem key={project.id} value={project.id}>
                <Box display="flex" alignItems="center" gap={1}>
                  <RenderAvatar
                    image={project.image}
                    fallbackText={project.name}
                    size={30}
                  />
                  <Typography variant="body1">{project.name}</Typography>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="secondary">Cancelar</Button>
        <Button onClick={handleSave} disabled={!selectedProjectId} variant="contained">
          Seleccionar Proyecto
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateProjectModal;
