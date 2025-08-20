import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  CircularProgress,
  TextField,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Popover,
  MenuItem,
  Select,
  Checkbox,
  ListItemText,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';

import AccountTreeIcon from '@mui/icons-material/AccountTree';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GroupIcon from '@mui/icons-material/Group';

import { fetchProjectById, updateProject, assignProjectResponsibles, removeResponsible, deleteProjectById } from '../../api/operationalProjects.js';
import { formatDateTime } from '../../utils/formatDateTime.js';
import { confirm } from 'material-ui-confirm';
import { fetchAllUsers } from '../../api/users.js';
import { stateColors } from '../../utils/stateColors.js';

import RenderAvatar from '../../components/RenderAvatar.jsx';
import IconCircle from './components/IconCircle.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAuth } from '../../contexts/AuthProvider.jsx';
import DeleteProjectDialog from './components/DeleteProjectDialog.jsx';
import EditProjectIntegrations from './components/EditProjectIntegrations.jsx';
import { updateProjectIntegrations } from '../../api/apis.js';
import { getIntegrationsDiff } from '../../utils/integrationsUtils/getIntegrationsDiff.js';

const roleIcon = (role) => {
  if (role === 'admin') { return <AdminPanelSettingsIcon fontSize="small" color="primary" /> }
  else { return <GroupIcon fontSize="small" color="action" />; }
};

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const addToast = useToast();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    description: '',
    image_url: '',
  });
  const [responsibles, setResponsibles] = useState([]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [search, setSearch] = useState('');
  const [filterState, setFilterState] = useState('todos');
  const [responsables, setResponsables] = useState([]);
  const [localImage, setLocalImage] = useState(null);
  const [originalResponsibles, setOriginalResponsibles] = useState([]);
  const [filterRole, setFilterRole] = useState('todos');

  const open = Boolean(anchorEl);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [integrationsSelected, setIntegrationsSelected] = useState({});
  const [originalIntegrations, setOriginalIntegrations] = useState({});
  const { toCreate, toUpdate, toDelete } = integrationsSelected && originalIntegrations
  ? getIntegrationsDiff(integrationsSelected, originalIntegrations)
  : { toCreate: [], toUpdate: [], toDelete: [] };

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchAllUsers();
        setResponsables(data);
      } catch (err) {
        addToast({ type: 'error', message: 'Error al cargar usuarios' });
      }
    };


    loadUsers();
  }, []);

  useEffect(() => {
    if (project) {
      const initialIntegrations = {};
      project.integrations?.filter(Boolean).forEach((integration) => {
  initialIntegrations[integration.platform] = {
    id: integration.id,
    name: integration.name,
    url: integration.url || null,
  };
});


      setIntegrationsSelected(initialIntegrations);
      setOriginalIntegrations(JSON.parse(JSON.stringify(initialIntegrations)));

      // setOriginalIntegrations(initialIntegrations);
    }
  }, [project]);


  const handleOpenPopover = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
    setSearch('');
  };

  const filteredResponsables = responsables
    .filter(res => {
      const fullName = `${res.firstName} ${res.lastName}`.toLowerCase();
      const matchesSearch = fullName.includes(search.toLowerCase());
      const matchesState = filterState === 'todos' ? true : res.state === filterState;
      const matchesRole = filterRole === 'todos' ? true : res.role === filterRole;
      return matchesSearch && matchesState && matchesRole;
    });

  const handleToggleResponsable = (res) => {
    if (res.state === 'eliminado') return;

    const exists = responsibles.some(r => r.id === res.id);
    if (exists) {
      setResponsibles(prev => prev.filter(r => r.id !== res.id));
    } else {
      setResponsibles(prev => [...prev, res]);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProjectById(id)
      .then(data => {
        console.log('Proyecto recibido desde backend:', data);
        setProject(data);
        setEditData({
          name: data.name || '',
          description: data.description || '',
          image_url: data.image_url || '',
        });
        setResponsibles(data.projectResponsibles || []);
        setOriginalResponsibles(data.projectResponsibles || []);
      })
      .catch(() => addToast({ type: 'error', message: 'Error al cargar el proyecto.' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    const newValue = (name === 'name' || name === 'description') ? value.trimStart() : value;
    setEditData(prev => ({ ...prev, [name]: newValue }));
  };

  const handleRemoveResponsible = async (respId, respName) => {
    const isOriginal = originalResponsibles.some(r => r.id === respId);

    try {
      const result = await confirm({
        title: "Eliminar Coordinador",
        description: `¿Está seguro que desea borrar a ${respName} del proyecto?`,
        confirmationText: "Sí, borrar",
        cancellationText: "No",
      });

      if (result.confirmed) {
        if (result.confirmed) {
          setResponsibles(prev => prev.filter(r => r.id !== respId));

          if (isOriginal) {
            await removeResponsible(id, respId);

            setOriginalResponsibles(prev => prev.filter(r => r.id !== respId));
          }

          addToast({ type: 'success', message: 'Responsable eliminado.' });
        }
      }
    } catch (error) {
      addToast({ type: 'error', message: 'Error al eliminar responsable.' });
    }
  };

  const handleSave = async () => {
  setSaving(true);
  try {
    const cleanedData = {
      ...editData,
      name: editData.name.trim(),
      description: editData.description.trim(),
    };

    // Actualizar datos básicos del proyecto
    await updateProject(id, cleanedData, localImage);

    // Detectar cambios en responsables
    const currentIds = responsibles.map(r => r.id);
    const originalIds = originalResponsibles.map(r => r.id);

    const newResponsibleIds = currentIds.filter(id => !originalIds.includes(id));
    const removedResponsibleIds = originalIds.filter(id => !currentIds.includes(id));

    if (newResponsibleIds.length > 0) {
      await assignProjectResponsibles({ projectId: id, responsibles: newResponsibleIds });
    }

    for (const removedId of removedResponsibleIds) {
      await removeResponsible(id, removedId);
    }

    await updateProjectIntegrations(id, {
      toCreate,
      toUpdate,
      toDelete,
    });

    // Refrescar proyecto desde backend
    const updatedProject = await fetchProjectById(id);

    setProject(updatedProject);
    setEditData({
      name: updatedProject.name || '',
      description: updatedProject.description || '',
      image_url: updatedProject.image_url || '',
    });
    setResponsibles(updatedProject.projectResponsibles || []);
    setOriginalResponsibles(updatedProject.projectResponsibles || []);
    setOriginalIntegrations(JSON.parse(JSON.stringify(integrationsSelected)));
    setIsEditing(false);

    addToast({
      type: 'success',
      message: 'Proyecto actualizado correctamente.',
      action: (
        <Button
          onClick={() => navigate('/proyectos')}
          sx={{ color: '#fff', textDecoration: 'underline', textTransform: 'none' }}
        >
          Ir a proyectos
        </Button>
      ),
    });
  } catch (err) {
    console.error(err);
    addToast({ type: 'error', message: 'Error al actualizar el proyecto. Inténtalo de nuevo más tarde.' });
  } finally {
    setSaving(false);
  }
};

  const handleCancel = () => {
    setEditData({
      name: project.name || '',
      description: project.description || '',
      image_url: project.image_url || '',
    });
    setResponsibles(originalResponsibles);
    setIntegrationsSelected(originalIntegrations);
    setIsEditing(false);
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  if (!project) {
    return <Box sx={{ textAlign: 'center', mt: 10 }}><Typography variant="h6" color="error">Proyecto no encontrado</Typography></Box>;
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLocalImage(file);
      setEditData((prev) => ({ ...prev, image_url: '' }));
    }
  };

  const handleRemoveImage = () => {
    setLocalImage(null);
    setEditData((prev) => ({ ...prev, image_url: '' }));
  };

  const handleDeleteProject = async () => {
    try {
      await deleteProjectById(id);
      addToast({ type: 'success', message: 'Proyecto eliminado correctamente.' });
      navigate('/proyectos');
    } catch (err) {
      addToast({ type: 'error', message: 'Error al eliminar proyecto. Inténtalo de nuevo más tarde.' });
    }
  }

  return (
    <>
      {isEditing && (
        <Box
          sx={{
            position: 'fixed',
            top: 80,
            right: 24,
            zIndex: 999,
            display: 'flex',
            gap: 1,
            bgcolor: 'background.paper',
            p: 1,
            borderRadius: 1,
            boxShadow: 3,
          }}
        >
          <Button variant="outlined" color="inherit" onClick={handleCancel} sx={{ ml: 1 }}>
            Cancelar
          </Button>
          <Button variant="contained" color="success" onClick={handleSave} disabled={saving || (editData.name === '' || editData.description === '')}>
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </Box >
      )}
      {
        !isEditing && (
          <>
            <Box
              sx={{
                position: 'fixed',
                top: 80,
                right: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                zIndex: 500,
                userSelect: 'none',
              }}
              onClick={() => navigate(`/planificacion/operativa/${id}`)}
              aria-label="Ver plan operativo"
              title="Ver plan operativo"
            >
              <ArrowUpwardIcon color="primary" sx={{ fontSize: 36, transform: 'rotate(90deg)' }} />
              <Typography variant="caption" color="primary" sx={{ mt: 0.5 }}>
                Ver plan operativo
              </Typography>
            </Box>
            {user?.role === 'admin' && (
              <Box sx={{
                position: 'sticky',
                width: 40,
                height: 'auto',
                gap: 2,
                top: 80,
                left: 20,
                zIndex: 500,
                display: 'flex',
                flexDirection: 'column',
              }}
              >
                <Tooltip title={`Borrar el proyecto`} placement='right'>
                  <IconButton
                    color="error"
                    sx={{
                      backgroundColor: '#fff',
                      boxShadow: 3,
                      '&:hover': {
                        backgroundColor: '#fdd',
                      },
                    }}
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <DeleteOutlineIcon fontSize="medium" />
                  </IconButton>
                </Tooltip>

                <Tooltip title={`Editar el proyecto`} placement='right'>
                  <IconButton
                    color="error"
                    sx={{
                      backgroundColor: '#fff',
                      boxShadow: 3,
                      '&:hover': {
                        backgroundColor: '#fdd',
                      },
                    }}
                    onClick={() => setIsEditing(true)}
                  >
                    <EditIcon fontSize="medium" />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </>
        )
      }



      <Box sx={{ p: 4, maxWidth: 700, mx: 'auto' }}>
        <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', mb: 1 }}>

          <RenderAvatar
            image={editData.image_url}
            localImage={localImage}
            fallbackText={editData.name}
            size={120}
            alt={project.name || "avatar proyecto"}
            type="project"
          />
          {isEditing && (
            <>
              {(localImage || editData.image_url) && (
                <IconButton
                  onClick={handleRemoveImage}
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    backgroundColor: 'white',
                    border: '1px solid #ccc',
                    boxShadow: 1,
                    ':hover': {
                      backgroundColor: '#e0e0e0',
                    },
                  }}
                  size="small"
                  aria-label="borrar imagen"
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}

              <IconButton
                onClick={() => fileInputRef.current.click()}
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  mr: 0.5,
                  right: localImage || editData.image_url ? 30 : 0,
                  backgroundColor: 'white',
                  border: '1px solid #ccc',
                  boxShadow: 1,
                  ':hover': {
                    backgroundColor: '#e0e0e0',
                  },
                }}
                size="small"
                aria-label="editar imagen"
              >
                <EditIcon fontSize="small" />
              </IconButton>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                ref={fileInputRef}
                style={{ display: 'none' }}
              />
            </>
          )}
        </Box>

        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            <strong>Creado: </strong> {`${formatDateTime(project.created_at).date} ${formatDateTime(project.created_at).time}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Última actualización: </strong> {`${formatDateTime(project.updated_at).date} ${formatDateTime(project.updated_at).time}`}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
            mt: 1,
            mb: 3,
          }}
        >
          <IconCircle
            icon={EmojiObjectsIcon}
            tooltip={`Plan estratégico ${project?.program?.objective?.strategicPlan?.year || "Sin año registrado"}, Misión: ${project?.program?.objective?.strategicPlan?.mission || 'No definida'}`}
            color="#4caf50"
          />
          <Box sx={{ width: 40, height: 2, bgcolor: 'grey.400' }} />
          <IconCircle
            icon={TrackChangesIcon}
            tooltip={`Objetivo: ${project.program?.objective?.title || 'No definido'}`}
            color="#f57c00"
          />
          <Box sx={{ width: 40, height: 2, bgcolor: 'grey.400' }} />
          <IconCircle
            icon={AccountTreeIcon}
            tooltip={`Programa: ${project.program?.description || 'No definido'}`}
            color="#1976d2"
          />
        </Box>

        <TextField
          label="Nombre del proyecto"
          name="name"
          fullWidth
          margin="normal"
          value={editData.name}
          onChange={handleChange}
          disabled={!isEditing}
          inputProps={{ maxLength: 50 }}
        />

        <TextField
          label="Descripción"
          name="description"
          fullWidth
          margin="normal"
          multiline
          minRows={3}
          value={editData.description}
          onChange={handleChange}
          disabled={!isEditing}
          inputProps={{ maxLength: 200 }}
        />

        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 1 }}>
            <Typography variant="h6">Responsables</Typography>
            {isEditing && user?.role !== 'coordinator' && (
              <Tooltip title={isEditing ? 'Añadir responsables' : 'Añade más responsables solo en modo edición'}>
                <span>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={handleOpenPopover}
                    disabled={!isEditing}
                    sx={{
                      ml: 1,
                      bgcolor: 'background.paper',
                      width: 28,
                      height: 28,
                      padding: 0,
                      boxShadow: 1,
                      borderRadius: '50%',
                      '&:hover': {
                        bgcolor: isEditing ? 'primary.main' : 'background.paper',
                        color: isEditing ? '#fff' : 'inherit',
                      },
                    }}
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>

          <Stack direction="row" spacing={2} sx={{ mt: 1, flexWrap: 'wrap' }}>
            {responsibles.length > 0 ? responsibles.map(resp => (
              <Box
                key={resp.id}
                onClick={() => {
                  if (!isEditing) {
                    navigate(`/usuario/${encodeURIComponent(resp.email)}`);
                  }
                }}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 80,
                  cursor: !isEditing ? 'pointer' : 'default',
                  '&:hover': !isEditing ? { opacity: 0.8 } : {},
                }}
              >
                <Tooltip
                  title={
                    <>
                      <strong>{`${resp.firstName} ${resp.lastName}` || 'Sin Nombre'}</strong>
                      <br />
                      {resp?.email || 'Sin email'}
                    </>
                  }
                  placement="bottom"
                  PopperProps={{
                    modifiers: [
                      {
                        name: 'offset',
                        options: {
                          offset: [0, 10],
                        },
                      },
                    ],
                  }}
                >
                  <RenderAvatar
                    image={resp?.image_url}
                    firstName={resp?.firstName}
                    lastName={resp?.lastName}
                    size={56}
                    alt={(`${resp?.firstName} ${resp?.lastName}`) || "avatar"}
                    type="user"
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 30,
                      left: 10,
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: stateColors[resp?.state] || '#bdbdbd',
                      border: '1px solid white',
                    }}
                  />
                </Tooltip>
                <Typography
                  variant="caption"
                  align="center"
                  noWrap
                  sx={{
                    mt: 0.5,
                    maxWidth: 56,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    display: 'block',
                  }}
                >
                  {`${resp.firstName} ${resp.lastName}` || "sin nombre"}
                </Typography>

                {isEditing && (
                  <Tooltip title="Eliminar responsable">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleRemoveResponsible(resp?.id, `${resp.firstName} ${resp.lastName}`)}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bgcolor: 'background.paper',
                        width: 24,
                        height: 24,
                        padding: 0,
                        boxShadow: 1,
                        '&:hover': { bgcolor: 'error.main', color: '#fff' },
                        borderRadius: '50%',
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            )) : (
              <Typography variant="body2" color="text.secondary">
                No hay responsables asignados.
              </Typography>
            )}
          </Stack>
          <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={handleClosePopover}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
            PaperProps={{ sx: { width: 400, p: 2 } }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <TextField
                size="small"
                autoFocus
                placeholder="Buscar responsables"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                fullWidth
              />
              <IconButton onClick={handleClosePopover}>
                <CloseIcon />
              </IconButton>
            </Box>

            {/* Segunda fila: filtros */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Select
                size="small"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                sx={{ flex: 1, fontSize: '0.875rem' }}
              >
                <MenuItem value="todos" sx={{ fontSize: '0.875rem' }}>Todos los roles</MenuItem>
                <MenuItem value="admin" sx={{ fontSize: '0.875rem' }}>Admin</MenuItem>
                <MenuItem value="coordinator" sx={{ fontSize: '0.875rem' }}>Coordinador</MenuItem>
              </Select>

              <Select
                size="small"
                value={filterState}
                onChange={(e) => setFilterState(e.target.value)}
                sx={{ flex: 1, fontSize: '0.875rem' }}
              >
                <MenuItem value="todos" sx={{ fontSize: '0.875rem' }}>Todos los estados</MenuItem>
                <MenuItem value="habilitado" sx={{ fontSize: '0.875rem' }}>Habilitados</MenuItem>
                <MenuItem value="deshabilitado" sx={{ fontSize: '0.875rem' }}>Deshabilitados</MenuItem>
                <MenuItem value="eliminado" sx={{ fontSize: '0.875rem' }}>Eliminados</MenuItem>
              </Select>
            </Box>

            {/* Lista de resultados */}
            <Box
              sx={{
                maxHeight: 300,
                overflowY: 'auto',
                border: '1px solid #ddd',
                borderRadius: 1,
              }}
            >
              {filteredResponsables.length === 0 ? (
                <Typography sx={{ p: 1, color: 'text.secondary' }}>
                  No hay responsables
                </Typography>
              ) : (
                filteredResponsables.map((res) => (
                  <MenuItem
                    key={res.id}
                    onClick={() => {
                      if (res.state !== 'eliminado') handleToggleResponsable(res);
                    }}
                    sx={{ userSelect: 'none', cursor: res.state === 'eliminado' ? 'default' : 'pointer' }}
                    disabled={res.state === 'eliminado'}
                  >
                    <Checkbox checked={responsibles.some(r => r.id === res.id)} disabled={res.state === 'eliminado'} />
                    <IconButton
                      color="inherit"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        backgroundColor: "transparent",
                        "&:hover": { backgroundColor: "transparent" },
                        position: 'relative'
                      }}
                    >
                      <RenderAvatar
                        image={res.image_url}
                        firstName={res.firstName}
                        lastName={res.lastName}
                        fallbackText={`${res.firstName} ${res.lastName}`}
                        size={32}
                        alt={`${res.firstName} ${res.lastName}`}
                        type="user"
                        sx={{ mr: 1 }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          left: 8,
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          backgroundColor: stateColors[res?.state] || '#bdbdbd',
                          border: '1px solid white',
                          pointerEvents: 'none',
                        }}
                      />
                    </IconButton>
                    <ListItemText
                      primary={`${res.firstName} ${res.lastName}`}
                      secondary={roleIcon(res.role)}
                      sx={{ flexGrow: 1 }}
                    />
                  </MenuItem>
                ))
              )}
            </Box>
          </Popover>
        </Box>

        <EditProjectIntegrations
          value={integrationsSelected}
          onChange={isEditing ? (newVal) => setIntegrationsSelected(newVal) : undefined}
          editable={isEditing}
          editProjectPage={true}
        />

      </Box>

      <DeleteProjectDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        project={project}
        onDeleted={handleDeleteProject}
      />

    </>
  );
};

export default ProjectDetailsPage;
