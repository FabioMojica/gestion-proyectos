import { useState, useEffect } from 'react';
import {
  Typography,
  Button,
  Card,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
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

import styles from './styles/ProjectIntegrations.module.css';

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
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Integra tu proyecto con una página de Facebook',
    icon: <FacebookIcon fontSize="large" style={{ color: platformColors.facebook }} />,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Integra tu proyecto con una página de Instagram',
    icon: <InstagramIcon fontSize="large" style={{ color: platformColors.instagram }} />,
  },
  {
    id: 'twitter',
    name: 'Twitter',
    description: 'Integra tu proyecto con una cuenta de Twitter',
    icon: <TwitterIcon fontSize="large" style={{ color: platformColors.twitter }} />,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    description: 'Integra tu proyecto con una cuenta de LinkedIn',
    icon: <LinkedIn fontSize="large" style={{ color: platformColors.linkedin }} />,
  },
  {
    id: 'github',
    name: 'Github',
    description: 'Conecta tu proyecto con un repositorio de GitHub',
    icon: <GitHubIcon fontSize="large" style={{ color: platformColors.github }} />,
  },
];

const ProjectIntegrations = ({ value = {}, onChange }) => {
  const [loading, setLoading] = useState({});
  const [error, setError] = useState({});
  const [projects, setProjects] = useState({});
  const [modalOpen, setModalOpen] = useState(null);
  const [searches, setSearches] = useState({});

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
    const newSelection = {
      ...value,
      [platformId]: { id: proj.id, name: proj.name, url: proj.url },
    };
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
    <div className={styles.container}>
      <Typography variant="h6" gutterBottom>
        🔌 Integraciones con APIs
      </Typography>

      <div className={styles.grid}>
        {integrations.map((integration) => {
          const isLoading = loading[integration.id];
          const isError = error[integration.id];
          const selectedProject = value[integration.id];

          return (
            <Card
              key={integration.id}
              className={`${styles.card} ${
                selectedProject ? styles.cardSelected : ''
              }`}
              style={{
                backgroundColor: selectedProject
                  ? alpha(platformColors[integration.id], 0.15)
                  : undefined,
              }}
            >
              <div className={styles.cardContent}>
                <div className={styles.cardHeader}>
                  <div>{integration.icon}</div>
                  <div className={styles.cardHeaderText}>
                    <Typography variant="subtitle1">{integration.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {integration.description}
                    </Typography>
                  </div>
                </div>

                {selectedProject && (
                  <div className={styles.chipContainer}>
                    <Chip
                      label={selectedProject.name}
                      onDelete={() => handleDeselectProject(integration.id)}
                      color="success"
                    />
                  </div>
                )}
              </div>

              <div className={styles.cardFooter}>
                <Button
                  variant="contained"
                  className={
                    isError
                      ? styles.btnError
                      : selectedProject
                      ? styles.btnSelected
                      : projects[integration.id]?.length
                      ? styles.btnPrimary
                      : styles.btnPrimary
                  }
                  disabled={isLoading}
                  onClick={() => {
                    if (isError) handleRetry(integration.id);
                    else if (projects[integration.id]?.length)
                      handleConnect(integration.id);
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
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal */}
      <Dialog
        open={!!modalOpen}
        onClose={() => setModalOpen(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle className={styles.modalTitle}>
          <div className={styles.modalTitleContent}>
            {modalOpen && integrations.find((i) => i.id === modalOpen)?.icon}
            <Typography variant="h6">
              {modalOpen ? modalTitles[modalOpen] : ''}
            </Typography>
          </div>

          <IconButton onClick={() => setModalOpen(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <List>
            {filteredProjects(modalOpen || '').map((proj) => (
              <ListItem key={proj.id} disablePadding>
                <ListItemButton className={styles.listItemButton}
                  onClick={() => {
                    handleSelectProject(modalOpen, proj);
                    setModalOpen(null);
                  }}
                >
                  <ListItemText primary={proj.name} secondary={proj.id} />
                  <Link
                    href={proj.url}
                    target="_blank"
                    rel="noopener"
                    underline="hover"
                    variant="body2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {proj.url}
                  </Link>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectIntegrations;
