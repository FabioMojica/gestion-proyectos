// import React, { useState } from 'react';
// import { Box, Typography, IconButton } from '@mui/material';
// import VisibilityIcon from '@mui/icons-material/Visibility';
// import DeleteIcon from '@mui/icons-material/Delete';
// import EditProjectModal from './EditProjectModal';

// const ProjectItem = ({ project, onClick, onDelete, onView, onEdit }) => {
//   if (!project) return null; 
//   const [showViewProject, setShowViewProject] = useState(false);

//   const handleViewProject = () => {
//     setShowViewProject(true);
//     onView?.();
//   };

//   const handleCloseViewProject = () => {
//     setShowViewProject(false);
//   };

//   const handleSaveChangesProject = (editedProject) => {
//     onEdit(editedProject);
//     handleCloseViewProject();
//   }

//   return (
//     <Box
//       sx={{
//         display: 'flex',
//         flexDirection: 'column',
//         justifyContent: 'space-between',
//         padding: 1,
//         '&:hover': { backgroundColor: '#f5f5f5' },
//         borderRadius: 1,
//         marginBottom: 1,
//         cursor: 'pointer',
//         border: '1px solid #e0e0e0',
//         boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
//       }}
//       onClick={onClick}
//     >
//       {/* Nombre del proyecto */}
//       <Box sx={{ marginBottom: 1 }}>
//         <Typography sx={{ fontWeight: 600 }}>Título del Proyecto:</Typography>
//         <Box
//           sx={{
//             padding: '4px',
//             backgroundColor: '#f5f5f5',
//             borderRadius: 1,
//             whiteSpace: 'normal',
//             wordBreak: 'break-word',
//             display: '-webkit-box',
//             WebkitBoxOrient: 'vertical',
//             overflow: 'hidden',
//             WebkitLineClamp: 2,
//           }}
//         >
//           {project.projectName}
//         </Box>
//       </Box>

//       {/* Descripción del proyecto */}
//       {project.projectDescription && (
//         <Box sx={{ marginBottom: 1 }}>
//           <Typography sx={{ fontWeight: 600 }}>Descripción:</Typography>
//           <Box
//             sx={{
//               padding: '4px',
//               backgroundColor: '#f5f5f5',
//               borderRadius: 1,
//               whiteSpace: 'normal',
//               wordBreak: 'break-word',
//               display: '-webkit-box',
//               WebkitBoxOrient: 'vertical',
//               overflow: 'hidden',
//               WebkitLineClamp: 3, // Puedes ajustar el número de líneas visibles
//             }}
//           >
//             {project.projectDescription}
//           </Box>
//         </Box>
//       )}

//       {/* Botones */}
//       <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
//         <IconButton
//           size="small"
//           onClick={(e) => {
//             e.stopPropagation();
//             handleViewProject();
//           }}
//         >
//           <VisibilityIcon fontSize="small" />
//         </IconButton>
//         <IconButton
//           size="small"
//           onClick={(e) => {
//             e.stopPropagation();
//             onDelete();
//           }}
//         >
//           <DeleteIcon fontSize="small" />
//         </IconButton>
//       </Box>
      
//       <EditProjectModal
//         open={showViewProject}
//         onClose={handleCloseViewProject}
//         project={project}
//         onSave={handleSaveChangesProject}
//       />
//     </Box>
//   );
// };

// export default ProjectItem;

import React, { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import EditProjectModal from './EditProjectModal.jsx';
import RenderAvatar from '../../../../generalcomponents/RenderAvatar';

const ProjectItem = ({ project, onClick, onDelete, onView, onEdit }) => {
  if (!project) return null;
  const [showViewProject, setShowViewProject] = useState(false);

  console.log("----------->",project)

  const handleViewProject = () => {
    setShowViewProject(true);
    onView?.();
  };

  const handleCloseViewProject = () => {
    setShowViewProject(false);
  };

  const handleSaveChangesProject = (editedProject) => {
    onEdit(editedProject);
    handleCloseViewProject();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 1,
        '&:hover': { backgroundColor: '#f5f5f5' },
        borderRadius: 1,
        marginBottom: 1,
        cursor: 'pointer',
        border: '1px solid #e0e0e0',
        boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
      }}
      onClick={onClick}
    >
      {/* Nombre e imagen del proyecto */}
      <Box sx={{ marginBottom: 1 }}>
        <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Proyecto:</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <RenderAvatar
            image={project.image}
            fallbackText={project.name}
            size={32}
          />
          <Typography sx={{ fontWeight: 500 }}>
            {project.name}
          </Typography>
        </Box>
      </Box>

      {/* Descripción del proyecto */}
      {project.projectDescription && (
        <Box sx={{ marginBottom: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>Descripción:</Typography>
          <Box
            sx={{
              padding: '4px',
              backgroundColor: '#f5f5f5',
              borderRadius: 1,
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              WebkitLineClamp: 3,
            }}
          >
            {project.projectDescription}
          </Box>
        </Box>
      )}

      {/* Botones */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            handleViewProject();
          }}
        >
          <VisibilityIcon fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Modal de edición */}
      <EditProjectModal
        open={showViewProject}
        onClose={handleCloseViewProject}
        project={project}
        onSave={handleSaveChangesProject}
      />
    </Box>
  );
};

export default ProjectItem;

