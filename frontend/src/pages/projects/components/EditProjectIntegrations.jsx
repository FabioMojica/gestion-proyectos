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
import styles from './styles/EditProjectIntegrations.module.css';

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
    <Box className={styles.container}>
      <Typography variant="h6" gutterBottom>
        🔌 Integraciones con APIs
      </Typography>

      <Box className={styles.grid}>
        {integrations.map((integration) => {
          const isLoading = loading[integration.id];
          const isError = error[integration.id];
          const selectedProject = localValue[integration.id];

          return (
            <Card
              key={integration.id}
              className={`${styles.card} ${selectedProject ? styles.cardSelected : ''}`}
            >
              <Box className={styles.cardHeader}>
                <Box>{integration.icon}</Box>
                <Box className={styles.cardInfo}>
                  <Typography variant="subtitle1">{integration.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {integration.description}
                  </Typography>
                </Box>
              </Box>

              {selectedProject && (
                <Box className={styles.chipWrapper}>
                  <Chip
                    label={selectedProject.name}
                    onDelete={editable ? () => handleDeselectProject(integration.id) : undefined}
                    color="success"
                  />
                </Box>
              )}

              {editable && (
                <Box className={styles.buttonWrapper}>
                  <Button
                    variant="contained"
                    disabled={isLoading}
                    className={
                      isError
                        ? styles.errorButton
                        : selectedProject
                          ? styles.successButton
                          : styles.primaryButton
                    }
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

      {/* Modal */}
      <Dialog open={!!modalOpen} onClose={() => setModalOpen(null)} fullWidth maxWidth="sm">
        <DialogTitle className={styles.modalTitle}>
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
            className={styles.searchInput}
          />
          <List className={styles.projectList}>
            {filteredProjects(modalOpen || '').map((proj) => (
              <ListItem key={proj.id} disablePadding>
                <ListItemButton onClick={() => handleSelectProject(modalOpen, proj)} className={styles.listItemButton}>
                  <ListItemText primary={proj.name} secondary={proj.id} />
                  <Link href={proj.url} target="_blank" rel="noopener" underline="hover" variant="body2" onClick={(e) => e.stopPropagation()}>
                    {proj.url}
                  </Link>
                </ListItemButton>
              </ListItem>
            ))}
            {(!projects[modalOpen] || projects[modalOpen].length === 0) && (
              <Typography variant="body2" color="text.secondary" className={styles.noProjects}>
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
