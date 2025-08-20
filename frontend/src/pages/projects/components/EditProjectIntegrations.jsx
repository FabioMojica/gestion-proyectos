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
} from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';
import { getProjectsByPlatform } from '../../../api/apis';

const integrations = [
  {
    id: 'github',
    name: 'Github',
    description: 'Conecta tu proyecto con repositorios de GitHub',
    icon: <GitHubIcon fontSize="large" />,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Integra tu proyecto con la API de Facebook',
    icon: <FacebookIcon fontSize="large" color="primary" />,
  },
];

const EditProjectIntegrations = ({ value = {}, onChange, editable = false }) => {
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [searches, setSearches] = useState({});
  const [localValue, setLocalValue] = useState(value);

  // Sincronizar con prop value
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Cargar proyectos al iniciar
  useEffect(() => {
    integrations.forEach(async (integration) => {
      if (!projects[integration.id]) {
        setLoading(integration.id);
        try {
          const data = await getProjectsByPlatform(integration.id);
          setProjects((prev) => ({ ...prev, [integration.id]: data }));
        } catch (err) {
          console.error(`Error cargando proyectos de ${integration.id}`, err);
          setError(integration.id);
        } finally {
          setLoading(null);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = (platformId) => {
    if (!editable) return;
    setExpanded(expanded === platformId ? null : platformId);
    setError(null);
  };

  const handleSearchChange = (platformId, value) => {
    setSearches((prev) => ({ ...prev, [platformId]: value }));
  };

  const handleSelectProject = (platformId, proj) => {
    if (!editable) return;

    // Construir URL pública según plataforma
    const url =
      platformId === 'github'
        ? `https://github.com/${proj.full_name || proj.name}`
        : `https://www.facebook.com/${proj.id}`;

    const newSelection = {
      ...localValue,
      [platformId]: {
        id: proj.id,
        name: proj.name,
        url,
      },
    };

    setLocalValue(newSelection);
    onChange?.(newSelection);
  };

  const handleDeselectProject = (platformId) => {
    if (!editable) return;
    const newSelection = { ...localValue, [platformId]: null };
    setLocalValue(newSelection);
    onChange?.(newSelection);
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

      <Box sx={{ display: 'grid', gap: 2 }}>
        {integrations.map((integration) => {
          const isLoading = loading === integration.id;
          const isError = error === integration.id;
          const selectedProject = localValue[integration.id];

          return (
            <Card key={integration.id} sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box sx={{ mr: 2 }}>{integration.icon}</Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1">{integration.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {integration.description}
                  </Typography>
                </Box>
                {editable && (
                  <Button
                    variant="outlined"
                    color={isError ? 'error' : 'primary'}
                    onClick={() => handleConnect(integration.id)}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <CircularProgress size={20} />
                    ) : isError ? (
                      'Reintentar'
                    ) : expanded === integration.id ? (
                      'Cerrar'
                    ) : (
                      'Conectar'
                    )}
                  </Button>
                )}
              </Box>

              {/* Chip con proyecto seleccionado */}
              {selectedProject && (
                <Chip
                  label={selectedProject.name}
                  onDelete={editable ? () => handleDeselectProject(integration.id) : undefined}
                  color="success"
                  sx={{ mb: 1 }}
                />
              )}

              {/* Lista expandida con búsqueda */}
              {expanded === integration.id && editable && (
                <Box sx={{ mt: 1 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Buscar..."
                    value={searches[integration.id] || ''}
                    onChange={(e) => handleSearchChange(integration.id, e.target.value)}
                    sx={{ mb: 1 }}
                  />
                  <List
                    dense
                    sx={{
                      maxHeight: 200,
                      overflowY: 'auto',
                      border: '1px solid #ddd',
                      borderRadius: 1,
                    }}
                  >
                    {filteredProjects(integration.id).map((proj) => {
                      const isSelected = selectedProject?.id === proj.id;
                      const projectUrl =
                        integration.id === 'github'
                          ? `https://github.com/${proj.full_name || proj.name}`
                          : `https://www.facebook.com/${proj.id}`;

                      return (
                        <ListItem
                          key={proj.id}
                          button
                          selected={isSelected}
                          onClick={() => handleSelectProject(integration.id, proj)}
                          sx={{ cursor: 'pointer', flexDirection: 'column', alignItems: 'flex-start' }}
                        >
                          <ListItemText primary={proj.name} secondary={proj.id} />
                          <Link
                            href={projectUrl}
                            target="_blank"
                            rel="noopener"
                            underline="hover"
                            variant="body2"
                          >
                            {projectUrl}
                          </Link>
                        </ListItem>
                      );
                    })}
                    {(!projects[integration.id] || projects[integration.id].length === 0) && (
                      <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                        No se encontraron proyectos disponibles
                      </Typography>
                    )}
                  </List>
                </Box>
              )}
            </Card>
          );
        })}
      </Box>
    </Box>
  );
};

export default EditProjectIntegrations;
