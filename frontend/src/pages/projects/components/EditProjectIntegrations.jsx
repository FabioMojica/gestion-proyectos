import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Link,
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


const integrations = [
  { id: 'facebook', name: 'Facebook', description: 'Integra tu proyecto con una página de Facebook', icon: <FacebookIcon fontSize="large" sx={{ color: platformColors.facebook }} /> },
  { id: 'instagram', name: 'Instagram', description: 'Integra tu proyecto con una página de Instagram', icon: <InstagramIcon fontSize="large" sx={{ color: platformColors.instagram }} /> },
  { id: 'twitter', name: 'Twitter', description: 'Integra tu proyecto con una cuenta de Twitter', icon: <TwitterIcon fontSize="large" sx={{ color: platformColors.twitter }} /> },
  { id: 'linkedin', name: 'LinkedIn', description: 'Integra tu proyecto con una cuenta de LinkedIn', icon: <LinkedIn fontSize="large" sx={{ color: platformColors.linkedin }} /> },
  { id: 'github', name: 'Github', description: 'Conecta tu proyecto con un repositorio de GitHub', icon: <GitHubIcon fontSize="large" sx={{ color: platformColors.github }} /> },
];


const modalTitles = {
  facebook: 'Selecciona una página de Facebook',
  github: 'Selecciona un repositorio de GitHub',
};

const EditProjectIntegrations = ({ value = {}, onChange, editable = true }) => {
  const [loading, setLoading] = useState({});
  const [error, setError] = useState({});
  const [projects, setProjects] = useState({});
  const [modalOpen, setModalOpen] = useState(null);
  const [searches, setSearches] = useState({});
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => setLocalValue(value), [value]);

  const fetchProjects = async (platformId) => {
    setLoading((prev) => ({ ...prev, [platformId]: true }));
    setError((prev) => ({ ...prev, [platformId]: false }));
    try {
      const data = await getProjectsByPlatform(platformId);
      setProjects((prev) => ({ ...prev, [platformId]: data }));
    } catch (err) {
      console.error(`Error cargando proyectos de ${platformId}`, err);
      setError((prev) => ({ ...prev, [platformId]: true }));
    } finally {
      setLoading((prev) => ({ ...prev, [platformId]: false }));
    }
  };

  useEffect(() => {
    integrations.forEach((integration) => {
      if (!projects[integration.id]) fetchProjects(integration.id);
    });
  }, []);

  const handleSelectProject = (platformId, proj) => {
    if (!editable) return;
    const url =
      platformId === 'github'
        ? `https://github.com/${proj.full_name || proj.name}`
        : `https://www.facebook.com/${proj.id}`;

    const newValue = { ...localValue, [platformId]: { id: proj.id, name: proj.name, url } };
    setLocalValue(newValue);
    onChange?.(newValue);
    setModalOpen(null);
  };

  const handleDeselectProject = (platformId) => {
    if (!editable) return;
    const newValue = { ...localValue, [platformId]: null };
    setLocalValue(newValue);
    onChange?.(newValue);
  };

  const filteredProjects = (platformId) => {
    const list = projects[platformId] || [];
    const search = (searches[platformId] || '').toLowerCase();
    return list.filter((p) => p.name.toLowerCase().includes(search));
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" gutterBottom>
        🔌 Integraciones con APIs
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        {integrations.map((integration) => {
          const isLoading = loading[integration.id];
          const isError = error[integration.id];
          const selectedProject = localValue[integration.id];

          return (
            <Card
              key={integration.id}
              sx={{
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                bgcolor: selectedProject
                  ? alpha(platformColors[integration.id], 0.15)
                  : 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Box>{integration.icon}</Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1">{integration.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {integration.description}
                  </Typography>
                </Box>
              </Box>

              {selectedProject && (
                <Box sx={{ mb: 1 }}>
                  <Chip
                    label={selectedProject.name}
                    onDelete={editable ? () => handleDeselectProject(integration.id) : undefined}
                    color="success"
                  />
                </Box>
              )}

              {editable && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    disabled={isLoading}
                    sx={{
                      backgroundColor: isError
                        ? '#f44336'
                        : selectedProject
                          ? '#4caf50'
                          : '#1976d2',
                      '&:hover': {
                        backgroundColor: isError
                          ? '#d32f2f'
                          : selectedProject
                            ? '#388e3c'
                            : '#1565c0',
                      },
                    }}
                    onClick={() => {
                      if (isError) fetchProjects(integration.id);
                      else setModalOpen(integration.id);
                    }}
                  >
                    {isLoading ? (
                      <CircularProgress size={20} />
                    ) : isError ? (
                      'Reintentar'
                    ) : selectedProject ? (
                      'Cambiar conexión'
                    ) : (
                      'Conectar'
                    )}
                  </Button>
                </Box>
              )}
            </Card>
          );
        })}
      </Box>

      {/* Modal para seleccionar proyecto */}
      <Dialog open={!!modalOpen} onClose={() => setModalOpen(null)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">{modalOpen ? modalTitles[modalOpen] : ''}</Typography>
          <IconButton onClick={() => setModalOpen(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            size="small"
            fullWidth
            placeholder="Buscar..."
            value={searches[modalOpen] || ''}
            onChange={(e) => setSearches((prev) => ({ ...prev, [modalOpen]: e.target.value }))}
            sx={{ mb: 1 }}
          />
          <List sx={{ maxHeight: 300, overflowY: 'auto' }}>
            {filteredProjects(modalOpen || '').map((proj) => (
              <ListItem key={proj.id} disablePadding>
                <ListItemButton
                  onClick={() => handleSelectProject(modalOpen, proj)}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
                >
                  <ListItemText primary={proj.name} secondary={proj.id} />
                  <Link href={proj.url} target="_blank" rel="noopener" underline="hover" variant="body2">
                    {proj.url}
                  </Link>
                </ListItemButton>
              </ListItem>
            ))}
            {(!projects[modalOpen] || projects[modalOpen].length === 0) && (
              <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                No se encontraron proyectos disponibles
              </Typography>
            )}
          </List>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default EditProjectIntegrations;
