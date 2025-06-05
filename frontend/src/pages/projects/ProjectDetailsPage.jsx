import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  CircularProgress,
  TextField,
  Button,
  IconButton,
  Avatar,
  Stack,
  Tooltip,
  Popover,
  MenuItem,
  Select,
  Checkbox,
  ListItemText
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';

import { fetchProjectById, updateProject, assignProjectResponsibles, removeResponsible } from '../../api/operationalProjects';
import { formatDateTime } from '../../utils/formatDateTime';
import { getImageUrl } from '../../utils/getImageUrl';
import { confirm } from 'material-ui-confirm';
import { fetchAllUsers } from '../../api/users';
import { stateColors } from '../../utils/stateColors';

const ToastMessage = ({ type = 'success', message, onClose }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 5000);
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? '#1f8733' : '#d13212';
  const Icon = type === 'success' ? CheckCircleOutlineIcon : ErrorOutlineIcon;

  return (
    <Box sx={{
      position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
      zIndex: 1300, bgcolor: bgColor, color: '#fff', px: 3, py: 2, borderRadius: 2,
      display: visible ? 'flex' : 'none', alignItems: 'center', boxShadow: 3,
      minWidth: 300, maxWidth: '80%', opacity: visible ? 1 : 0,
    }}>
      <Icon sx={{ mr: 1 }} />
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="body1">{message}</Typography>
      </Box>
      <IconButton onClick={onClose} sx={{ color: '#fff', ml: 1 }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
};

const ProjectDetailsPage = () => {
  const { id } = useParams();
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
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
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
        setProject(data);
        setEditData({
          name: data.name || '',
          description: data.description || '',
          image_url: data.image_url || '',
        });
        setResponsibles(data.projectResponsibles || []);
        setOriginalResponsibles(data.projectResponsibles || []);
      })
      .catch(() => setError('Error al cargar el proyecto'))
      .finally(() => setLoading(false));
  }, [id]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
    setError(null);
    setSuccessMsg(null);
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
        setResponsibles(prev => prev.filter(r => r.id !== respId));

        if (isOriginal) {
          await removeResponsible(id, respId);
          setSuccessMsg('Responsable eliminado.');
        } else {
          setSuccessMsg('Responsable eliminado.');
        }
      }
    } catch (error) {
      setError('Error al eliminar responsable.');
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

      const updatedProject = await fetchProjectById(id);

      setProject(updatedProject);
      setEditData({
        name: updatedProject.name || '',
        description: updatedProject.description || '',
        image_url: updatedProject.image_url || '',
      });
      setResponsibles(updatedProject.projectResponsibles || []);
      setIsEditing(false);
      setSuccessMsg('Proyecto actualizado correctamente.');
    } catch (err) {
      console.error(err);
      setError('Error al actualizar el proyecto.');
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
    setIsEditing(false);
    setError(null);
    setSuccessMsg(null);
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
      setSuccessMsg(null);
      setError(null);
    }
  };

  return (
    <>
      {successMsg && <ToastMessage type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}
      {error && <ToastMessage type="error" message={error} onClose={() => setError(null)} />}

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
            zIndex: 1400,
            userSelect: 'none',
          }}
          onClick={() => navigate(`/plan-operativo/${id}`)}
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
          <Avatar
            src={localImage ? URL.createObjectURL(localImage) : getImageUrl(project.image_url)}
            alt={project?.name || 'Proyecto'}
            sx={{
              width: 120,
              height: 120,
              fontSize: 48,
              margin: '0 auto',
              bgcolor: project?.image_url ? 'transparent' : '#1976d2',
            }}
          />
          {isEditing && (
            <>
              <IconButton
                onClick={() => fileInputRef.current.click()}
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

        <Box sx={{ textAlign: 'center', mb: 1 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            <strong>Creado: </strong> {formatDateTime(project.created_at)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong>Última actualización: </strong> {formatDateTime(project.updated_at)}
          </Typography>
        </Box>

        <TextField
          label="Nombre del proyecto"
          name="name"
          fullWidth
          margin="normal"
          value={editData.name}
          onChange={handleChange}
          disabled={!isEditing}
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
        />

        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 1 }}>
            <Typography variant="h6">Responsables</Typography>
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
                  title={resp?.email || 'Sin email'}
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
                  <Avatar
                    src={getImageUrl(resp?.image_url)}
                    alt={resp?.name || 'Responsable'}
                    sx={{ bgcolor: '#bbb', width: 56, height: 56 }}
                  >
                    {(!resp?.image_url && (resp?.name || resp?.name)) ? (resp?.name || resp.name).charAt(0).toUpperCase() : null}
                  </Avatar>
                </Tooltip>
                <Typography variant="caption" align="center" noWrap sx={{ mt: 0.5 }}>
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
            <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setIsEditing(true)}>
              Editar
            </Button>
          )}
        </Box>
      </Box>
    </>
  );
};

export default ProjectDetailsPage;
