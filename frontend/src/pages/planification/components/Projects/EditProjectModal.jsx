// import React, { useEffect, useState, useRef } from 'react';
// import { Modal, Box, Typography, TextField, Button } from '@mui/material';

// const EditProjectModal = ({ open, onClose, project, onSave }) => {
//   const [name, setName] = useState('');
//   const [description, setDescription] = useState('');
//   const [isValid, setIsValid] = useState(false);
//   const originalProject = useRef({});

//   useEffect(() => {
//     if (project) {
//       const initialName = project.projectName || '';
//       const initialDesc = project.projectDescription || '';
//       setName(initialName);
//       setDescription(initialDesc);
//       originalProject.current = {
//         projectName: initialName,
//         projectDescription: initialDesc
//       };
//     }
//   }, [project]);

//   useEffect(() => {
//     const trimmedName = name.trim();
//     const trimmedDesc = description.trim();
//     setIsValid(trimmedName.length > 0 && trimmedDesc.length > 0);
//   }, [name, description]);

//   const handleSave = () => {
//     const cleanedName = name.trimStart().replace(/\s+$/, '');
//     const cleanedDesc = description.trimStart().replace(/\s+$/, '');
//     if (cleanedName && cleanedDesc) {
//       onSave({ ...project, projectName: cleanedName, projectDescription: cleanedDesc });
//       onClose();
//     }
//   };

//   const handleCancel = () => {
//     setName(originalProject.current.projectName);
//     setDescription(originalProject.current.projectDescription);
//     onClose();
//   };

//   return (
//     <Modal 
//       open={open} 
//       onClose={(e, reason) => {
//         if (reason !== 'backdropClick') onClose();
//       }}
//     >
//       <Box sx={{
//         position: 'absolute', top: '50%', left: '50%',
//         transform: 'translate(-50%, -50%)',
//         width: 450, bgcolor: 'background.paper',
//         borderRadius: 2, boxShadow: 24, p: 4
//       }}>
//         <Typography variant="h6" gutterBottom>
//           Editar Proyecto
//         </Typography>
//         <TextField
//           fullWidth
//           label="Nombre del Proyecto"
//           value={name}
//           onChange={(e) => setName(e.target.value || '')}
//           variant="outlined"
//           sx={{ mb: 2 }}
//         />
//         <TextField
//           fullWidth
//           multiline
//           rows={4}
//           label="Descripción del Proyecto"
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//           variant="outlined"
//         />
//         <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
//           <Button onClick={handleCancel} color="secondary">Cancelar</Button>
//           <Button onClick={handleSave} disabled={!isValid} variant="contained">
//             Guardar Cambios
//           </Button>
//         </Box>
//       </Box>
//     </Modal>
//   );
// };

// export default EditProjectModal;

import { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, MenuItem, Select, InputLabel, FormControl, Box, Typography
} from '@mui/material';
import { fetchAllOperationalProjects } from '../../../../api/operationalProjects.js';
import RenderAvatar from '../../../../generalcomponents/RenderAvatar.jsx';

const EditProjectModal = ({ open, onClose, project, onSave }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadProjects();
      setSelectedProjectId(project?.id || '');
    }
  }, [open, project]);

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
      <DialogTitle>Editar Proyecto Operativo</DialogTitle>
      <DialogContent>
        <FormControl fullWidth margin="normal">
          <InputLabel id="edit-select-project-label">Proyecto Operativo</InputLabel>
          <Select
            label="Proyecto Operativo"
            labelId="edit-select-project-label"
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
          Guardar Cambios
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProjectModal;
