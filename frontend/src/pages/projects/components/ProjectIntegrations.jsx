import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  TextField,
  Chip,
  Link,
  ListItemButton,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from '@mui/material';
import { alpha } from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedIn from '@mui/icons-material/LinkedIn';
import { getProjectsByPlatform } from '../../../api/apis';


const platformColors = {
  facebook: '#1877F2',
  instagram: '#E1306C',
  twitter: '#1DA1F2',
  linkedin: '#1DA1F2',
  github: '#181717',
};

const modalTitles = {
  facebook: 'Selecciona una página de Facebook',
  instagram: 'Selecciona una página de Instagram',
  twitter: 'Selecciona una cuenta de Twitter',
  linkedin: 'Selecciona una cuenta de LinkedIn',
  github: 'Selecciona un repositorio de GitHub',
};

const integrations = [
  { id: 'facebook', name: 'Facebook', description: 'Integra tu proyecto con una página de Facebook', icon: <FacebookIcon fontSize="large" sx={{ color: platformColors.facebook }} /> },
  { id: 'instagram', name: 'Instagram', description: 'Integra tu proyecto con una página de Instagram', icon: <InstagramIcon fontSize="large" sx={{ color: platformColors.instagram }} /> },
  { id: 'twitter', name: 'Twitter', description: 'Integra tu proyecto con una cuenta de Twitter', icon: <TwitterIcon fontSize="large" sx={{ color: platformColors.twitter }} /> },
  { id: 'linkedin', name: 'LinkedIn', description: 'Integra tu proyecto con una cuenta de LinkedIn', icon: <LinkedIn fontSize="large" sx={{ color: platformColors.linkedin }} /> },
  { id: 'github', name: 'Github', description: 'Conecta tu proyecto con un repositorio de GitHub', icon: <GitHubIcon fontSize="large" sx={{ color: platformColors.github }} /> },
];

const ProjectIntegrations = ({ value = {}, onChange }) => {
  const [loading, setLoading] = useState({});
  const [error, setError] = useState({});
  const [projects, setProjects] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [searches, setSearches] = useState({});
  const [modalOpen, setModalOpen] = useState(null); // integración activa para modal

  const fetchProjects = async (integrationId) => {
    setLoading((prev) => ({ ...prev, [integrationId]: true }));
    setError((prev) => ({ ...prev, [integrationId]: false }));
    try {
      const data = await getProjectsByPlatform(integrationId);
      setProjects((prev) => ({ ...prev, [integrationId]: data }));
    } catch (err) {
      console.error(`Error cargando proyectos de ${integrationId}`, err);
      setError((prev) => ({ ...prev, [integrationId]: true }));
    } finally {
      setLoading((prev) => ({ ...prev, [integrationId]: false }));
    }
  };

  useEffect(() => {
    integrations.forEach((integration) => {
      if (!projects[integration.id]) fetchProjects(integration.id);
    });
  }, []);

  const handleConnect = (platformId) => {
    if (projects[platformId]?.length) setModalOpen(platformId);
  };

  const handleRetry = (platformId) => {
    fetchProjects(platformId);
  };

  const handleSelectProject = (platformId, proj) => {
    const newSelection = { ...value, [platformId]: { id: proj.id, name: proj.name, url: proj.url } };
    onChange?.(newSelection);
  };

  const handleDeselectProject = (platformId) => {
    const newSelection = { ...value, [platformId]: null };
    onChange?.(newSelection);
  };

  const filteredProjects = (platformId) => {
    const list = projects[platformId] || [];
    const search = (searches[platformId] || '').toLowerCase();
    return list.filter((p) => p.name.toLowerCase().includes(search));
  };

  return (
    <Box sx={{ mt: 0 }}>
      <Box sx={{ mt: 0 }}>
        <Typography variant="h6" gutterBottom>
          🔌 Integraciones con APIs
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gap: 2, // menos separación
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, // responsive
            alignItems: 'stretch', // todas las cards con altura igual
          }}
        >
          {integrations.map((integration) => {
            const isLoading = loading[integration.id];
            const isError = error[integration.id];
            const selectedProject = value[integration.id];

            return (
              <Card
                key={integration.id}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: selectedProject
                    ? alpha(platformColors[integration.id], 0.15)
                    : 'background.paper',
                  color: selectedProject ? 'text.primary' : 'inherit',
                }}
              >
                {/* Contenido principal */}
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Box>{integration.icon}</Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1">{integration.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {integration.description}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Chips si hay proyecto seleccionado */}
                  {selectedProject && (
                    <Box sx={{ mb: 1 }}>
                      <Chip
                        label={selectedProject.name}
                        onDelete={() => handleDeselectProject(integration.id)}
                        color="success"
                      />
                    </Box>
                  )}
                </Box>

                {/* Botón siempre abajo a la derecha */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    sx={{
                      backgroundColor: isError
                        ? '#f44336'
                        : selectedProject
                          ? '#4caf50'
                          : projects[integration.id]?.length
                            ? '#1976d2'
                            : '#1976d2',
                      '&:hover': {
                        backgroundColor: isError
                          ? '#d32f2f'
                          : selectedProject
                            ? '#388e3c'
                            : '#1565c0',
                      },
                    }}
                    disabled={isLoading}
                    onClick={() => {
                      if (isError) handleRetry(integration.id);
                      else if (projects[integration.id]?.length) handleConnect(integration.id);
                      else fetchProjects(integration.id);
                    }}
                  >
                    {isLoading ? (
                      <CircularProgress size={20} />
                    ) : isError ? (
                      'Reintentar'
                    ) : selectedProject ? (
                      'Cambiar conexión'
                    ) : projects[integration.id]?.length ? (
                      'Conectar'
                    ) : (
                      'Cargar'
                    )}
                  </Button>
                </Box>
              </Card>
            );
          })}
        </Box>
      </Box>


      {/* Modal para mostrar datos cargados */}
      <Dialog
        open={!!modalOpen}
        onClose={() => setModalOpen(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {modalOpen && integrations.find(i => i.id === modalOpen)?.icon}
            <Typography variant="h6">
              {modalOpen ? modalTitles[modalOpen] : ''}
            </Typography>
          </Box>

          <IconButton onClick={() => setModalOpen(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>


        <DialogContent>
          <List>
            {filteredProjects(modalOpen || '').map((proj) => (
              <ListItem key={proj.id} disablePadding>
                <ListItemButton
                  onClick={() => {
                    handleSelectProject(modalOpen, proj);
                    setModalOpen(null); // cerrar modal
                  }}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}
                >
                  <ListItemText primary={proj.name} secondary={proj.id} />
                  <Link
                    href={proj.url}
                    target="_blank"
                    rel="noopener"
                    underline="hover"
                    variant="body2"
                  >
                    {proj.url}
                  </Link>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>

    </Box>
  );
};

export default ProjectIntegrations;
