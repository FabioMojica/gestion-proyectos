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
  ListItemText
} from '@mui/material';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';  
import TrackChangesIcon from '@mui/icons-material/TrackChanges';

import AccountTreeIcon from '@mui/icons-material/AccountTree';    

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';

import { fetchProjectById, updateProject, assignProjectResponsibles, removeResponsible } from '../../api/operationalProjects';
import { formatDateTime } from '../../utils/formatDateTime';
import { confirm } from 'material-ui-confirm';
import { fetchAllUsers } from '../../api/users';
import { stateColors } from '../../utils/stateColors';

import RenderAvatar from '../../generalcomponents/RenderAvatar.jsx';
import IconCircle from './IconCircle.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAuth } from '../../contexts/AuthProvider.jsx';

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  console.log(user)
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

  const open = Boolean(anchorEl);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchAllUsers();
        setResponsables(data);
      } catch (err) {
        addToast({ type: 'error', message: 'Error al cargar usuarios' });
        console.error('Error al cargar usuarios:', err);
      }
    };

    loadUsers();
  }, []);

  const handleOpenPopover = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
    setSearch('');
  };


  const filteredResponsables = responsables
    .filter(res => !responsibles.some(r => r.id === res.id))
    .filter(res => {
      const matchesSearch = res.name.toLowerCase().includes(search.toLowerCase());
      const matchesState = filterState === 'todos' ? true : res.state === filterState;
      return matchesSearch && matchesState;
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

  const getNewResponsibleIds = (original, current) => {
    const originalIds = original.map(r => r.id);
    return current
      .map(r => r.id)
      .filter(id => !originalIds.includes(id));
  };

  useEffect(() => {
    setLoading(true);
    fetchProjectById(id)
      .then(data => {
        console.log("data proalqlql", data);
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
    setEditData(prev => ({ ...prev, [name]: value }));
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

            // También actualizamos los originales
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
      await updateProject(id, editData, localImage);

      const newResponsibleIds = getNewResponsibleIds(project.projectResponsibles || [], responsibles);

      if (newResponsibleIds.length > 0) {
        await assignProjectResponsibles({
          projectId: id,
          responsibles: newResponsibleIds,
        });
      }
      const removedResponsibleIds = originalResponsibles
        .map(r => r.id)
        .filter(id => !responsibles.some(r => r.id === id));

      for (const removedId of removedResponsibleIds) {
        await removeResponsible(id, removedId);
      }

      const updatedProject = await fetchProjectById(id);

      setProject(updatedProject);
      setEditData({
        name: updatedProject.name || '',
        description: updatedProject.description || '',
        image_url: updatedProject.image_url || '',
      });
      setResponsibles(updatedProject.projectResponsibles || []);
      setOriginalResponsibles(updatedProject.projectResponsibles || []); // actualizar originales
      setIsEditing(false);

      addToast({
        type: 'success', message: 'Proyecto actualizado correctamente.', action: (
          <Button
            onClick={() => navigate('/proyectos')}
            sx={{
              color: '#fff',
              textDecoration: 'underline',
              textTransform: 'none',
            }}
          >
            Ir a proyectos
          </Button>
        ),
      });
    } catch (err) {
      console.error(err);
      addToast({ type: 'error', message: 'Error al actualizar el proyecto.' });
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

  return (
    <>
      {!isEditing && (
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
      )}

      <Box sx={{ p: 4, maxWidth: 700, mx: 'auto' }}>
        <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', mb: 1 }}>
          <RenderAvatar
            image={editData.image_url}
            localImage={localImage}
            fallbackText={project.name}
            size={120}
            alt={project.name}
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
            <strong>Creado: </strong> {formatDateTime(project.created_at)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Última actualización: </strong> {formatDateTime(project.updated_at)}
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
            tooltip={`Plan estratégico ${project?.program?.objective?.strategicPlan?.year}, Misión: ${project?.program?.objective?.strategicPlan?.mission || 'No definida'}`}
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
                      <strong>{resp?.name || 'Sin Nombre'}</strong>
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
                    fallbackText={resp?.name}
                    size={56}
                    alt={resp?.name}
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
                  {resp?.name || 'Sin Nombre'}
                </Typography>

                {isEditing && (
                  <Tooltip title="Eliminar responsable">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleRemoveResponsible(resp?.id, resp?.name)}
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
            PaperProps={{ sx: { width: 350, p: 2 } }}
          >
            <Box sx={{ display: 'flex', mb: 1, alignItems: 'center', gap: 1 }}>
              <TextField
                size="small"
                autoFocus
                placeholder="Buscar responsables"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ flexGrow: 1 }}
              />

              <Select
                size="small"
                value={filterState}
                onChange={(e) => setFilterState(e.target.value)}
                sx={{ minWidth: 130 }}
              >
                <MenuItem value="todos">Todos</MenuItem>
                <MenuItem value="habilitado">Habilitados</MenuItem>
                <MenuItem value="deshabilitado">Deshabilitados</MenuItem>
                <MenuItem value="eliminado">Eliminados</MenuItem>
              </Select>

              <IconButton onClick={handleClosePopover}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Box
              sx={{
                maxHeight: 200,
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
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        bgcolor: stateColors[res.state],
                        mr: 1.5,
                      }}
                    />
                    <Checkbox checked={responsibles.some(r => r.id === res.id)} disabled={res.state === 'eliminado'} />
                    <ListItemText primary={res.name} />
                  </MenuItem>
                ))
              )}
            </Box>
          </Popover>
        </Box>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          {isEditing ? (
            <>
              <Button variant="contained" color="success" onClick={handleSave} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button variant="outlined" color="inherit" onClick={handleCancel} sx={{ ml: 1 }}>
                Cancelar
              </Button>
            </>
          ) : (
            user?.role !== 'coordinator' && (
              <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setIsEditing(true)}>
                Editar
              </Button>
            )

          )}
        </Box>
      </Box>
    </>
  );
};

export default ProjectDetailsPage;
