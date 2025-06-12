import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Avatar,
  CircularProgress,
  TextField,
  Button,
  MenuItem,
  IconButton,
  Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import { fetchUserByEmail, updateUser } from '../../api/users';
import { formatDateTime } from '../../utils/formatDateTime';
import { useToast } from '../../contexts/ToastContext';
import { validateEmail } from '../../utils/createUserUtils.js';
import { stateColors } from '../../utils/stateColors.js';
import { mapRole } from '../../utils/mapRole.js';
import RenderAvatar from '../../generalcomponents/RenderAvatar.jsx';
import { useAuth } from '../../contexts/AuthProvider.jsx';

const UserDetailsPage = () => {
  const { user: authUser, updateUserContext } = useAuth();

  const addToast = useToast();
  const navigate = useNavigate();
  const { email } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [emailError, setEmailError] = useState('');

  const [localImage, setLocalImage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetchUserByEmail(email)
      .then((data) => {
        setUser(data);
        setEditData({
          name: data.name || '',
          role: data.role || '',
          email: data.email || '',
          image_url: data.image_url || '',
          state: data.state || 'habilitado',
        });
        setLocalImage(null);
        setIsEditing(false);
      })
      .catch(() => {
        addToast({ type: 'error', message: 'Error al cargar el usuario.' });
      })
      .finally(() => setLoading(false));
  }, [email]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ textAlign: 'center', mt: 10 }}>
        <Typography variant="h6" color="error">
          Usuario no encontrado
        </Typography>
      </Box>
    );
  }

  const isOwnProfile = authUser?.email === user.email;

  const authRole = authUser?.role;

  console.log(authRole);

  const canEditFields =
    authRole === 'admin';

  const canEditImage =
    (authRole === 'admin') || (authRole === 'coordinator' && isOwnProfile);

  const showEditButton = authRole === 'admin' || (authRole === 'coordinator' && isOwnProfile);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Si no puede editar campos excepto imagen, bloquear cambios en campos diferentes a image_url
    if (!canEditFields && name !== 'image_url') return;

    setEditData((prev) => ({ ...prev, [name]: value }));

    if (name === 'email') {
      if (!validateEmail(value)) {
        setEmailError('El email no es válido');
      } else {
        setEmailError('');
      }
    }
  };

  const handleImageChange = (e) => {
    console.log("cambiando imagen")
    if (!canEditImage) return;

    const file = e.target.files[0];
    if (file) {
      setLocalImage(file);
      setEditData((prev) => ({ ...prev, image_url: '' }));
    }
  };

  const handleRemoveImage = () => {
    if (!canEditImage) return;
    setLocalImage(null);
    setEditData((prev) => ({ ...prev, image_url: '' }));
  };

  const getChangedFields = () => {
    const changed = {};
    for (const key in editData) {
      if (key === 'image_url' && localImage) {
        changed['file'] = localImage;
        continue;
      }
      if (editData[key] !== user[key]) {
        changed[key] = editData[key];
      }
    }
    return changed;
  };

  const handleSave = async () => {
    setSaving(true);

    if (!editData.name || !editData.email) {
      addToast({ type: 'error', message: 'Los campos Nombre y Email son obligatorios.' });
      setSaving(false);
      return;
    }

    const changedData = getChangedFields();
    if (Object.keys(changedData).length === 0) {
      addToast({ type: 'error', message: 'No hay cambios para guardar.' });
      setSaving(false);
      return;
    }

    try {
      if (changedData.file) {
        const formData = new FormData();
        for (const key in changedData) {
          formData.append(key, changedData[key]);
        }
        await updateUser(user.email, formData);
      } else {
        await updateUser(user.email, changedData);
      }

      const updatedUser = await fetchUserByEmail(editData.email);
      setUser(updatedUser);
      if (authUser?.email === user.email) {
        updateUserContext(updatedUser);
      }
      setEditData({
        name: updatedUser.name || '',
        role: updatedUser.role || '',
        email: updatedUser.email || '',
        image_url: updatedUser.image_url || '',
        state: updatedUser.state || 'habilitado',
      });
      setLocalImage(null);
      setIsEditing(false);
      addToast({
        type: 'success',
        message: 'Usuario actualizado correctamente.',
        ...(authUser?.email !== user.email && {
          action: (
            <Button
              onClick={() => navigate('/coordinadores')}
              sx={{
                color: '#fff',
                textDecoration: 'underline',
                textTransform: 'none',
              }}
            >
              Ir a coordinadores de proyectos
            </Button>
          ),
        }),
      });

      if (editData.email !== email) {
        navigate(`/usuario/${encodeURIComponent(editData.email)}`, { replace: true });
      }
    } catch {
      addToast({ type: 'error', message: 'Error al actualizar el usuario.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      name: user.name || '',
      role: user.role || '',
      email: user.email || '',
      image_url: user.image_url || '',
      state: user.state || 'habilitado',
    });
    setLocalImage(null);
    setIsEditing(false);
    setEmailError('');
  };

  const changedFields = getChangedFields();
  const isSaveDisabled =
    !isEditing || saving || Object.keys(changedFields).length === 0 || !!emailError;

  return (
    <>
      <Box sx={{ p: 2, maxWidth: 600, mx: 'auto' }}>
        <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', mb: 1 }}>
          <RenderAvatar
            image={editData.image_url}
            localImage={localImage}
            fallbackText={user.name}
            size={120}
            alt={user.name}
          />

          {/* Solo mostrar controles imagen si puede editar imagen */}
          {canEditImage && isEditing && (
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
                onClick={() => {
                  fileInputRef.current.value = null;
                  fileInputRef.current.click();
                }}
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

        <Box sx={{ textAlign: 'center', mb: 1 }}>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary">
              <strong>Creado el: </strong> {formatDateTime(user.created_at)}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              <strong>Última actualización: </strong> {formatDateTime(user.updated_at)}
            </Typography>
          </Box>

          {authRole === 'coordinator' && (
            <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <strong>Rol:</strong> {mapRole(authRole)}
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: stateColors[user.state] || 'grey',
                  border: '1px solid #ccc',
                }}
              />
            </Typography>
          )}
        </Box>

        <Box sx={{ textAlign: 'center', mb: 1 }}>
          {user.projects && user.projects.length > 0 ? (
            <>
              <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
                <strong>Proyectos asignados:</strong>
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                {user.projects.map((project) => (
                  <Tooltip key={project.name} title={project.name} arrow>
                    <Box
                      sx={{
                        cursor: 'pointer',
                        border: '2px solid #ccc',
                        borderRadius: '50%',
                        display: 'inline-block',
                        p: '2px',
                      }}
                    >
                      <RenderAvatar image={project.image_url} fallbackText={project.name} size={32} alt={project.name} />
                    </Box>
                  </Tooltip>
                ))}
              </Box>
            </>
          ) : (
            <Typography variant="body2" color="textSecondary">
              Este usuario no tiene proyectos asignados
            </Typography>
          )}
        </Box>

        <TextField
          label="Nombre"
          name="name"
          value={editData.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputProps={{
            readOnly: !canEditFields || !isEditing,
            sx: (authRole === 'coordinator') ? {
              '&:hover .MuiInputBase-input': {
                color: 'inherit',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(0, 0, 0, 0.23)',
              },
            } : {}
          }}
          inputProps={{ maxLength: 30 }}
        />

        <TextField
          label="Email"
          name="email"
          value={editData.email}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputProps={{
            readOnly: !canEditFields || !isEditing,
            sx: (authRole === 'coordinator') ? {
              '&:hover .MuiInputBase-input': {
                color: 'inherit', 
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(0, 0, 0, 0.23)', 
              },
            } : {}
          }}
          inputProps={{ maxLength: 30 }}
          error={!!emailError}
          helperText={emailError}
        />

        {authRole === 'admin' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TextField
              label="Rol"
              name="role"
              select
              value={editData.role}
              onChange={handleChange}
              fullWidth
              margin="normal"
              disabled={!canEditFields || !isEditing}
            >
              <MenuItem value="coordinator">Coordinador de Proyecto</MenuItem>
              <MenuItem value="admin">Administrador</MenuItem>
            </TextField>

            <TextField
              label="Estado"
              name="state"
              select
              value={editData.state}
              onChange={handleChange}
              fullWidth
              margin="normal"
              disabled={!canEditFields || !isEditing}
              sx={{
                '& .MuiSelect-select': {
                  color: stateColors[editData.state] || 'inherit',
                },
              }}
            >
              {Object.entries(stateColors).map(([key, color]) => (
                <MenuItem key={key} value={key} sx={{ color }}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </MenuItem>
              ))}
            </TextField>

            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                flexShrink: 0,
                bgcolor: stateColors[editData.state] || 'transparent',
                ml: 2,
                mt: '16px',
                border: '1px solid #ccc',
              }}
            />

            <Tooltip
              title={
                <Box sx={{ p: 1, fontSize: '0.9rem' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        flexShrink: 0,
                        bgcolor: stateColors.habilitado,
                        borderRadius: '50%',
                        mr: 1,
                      }}
                    />
                    Habilitado: Acceso a lectura y edición de proyectos asignados
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        flexShrink: 0,
                        bgcolor: stateColors.deshabilitado,
                        borderRadius: '50%',
                        mr: 1,
                      }}
                    />
                    Deshabilitado: Solo acceso a proyectos en modo lectura
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        flexShrink: 0,
                        bgcolor: stateColors.eliminado,
                        borderRadius: '50%',
                        mr: 1,
                      }}
                    />
                    Eliminado: Solo el rol coordinador no tendrá acceso al sistema (continúa en la base de datos)
                  </Box>
                </Box>
              }
              placement="right"
            >
              <InfoOutlined sx={{ ml: 1, mt: '16px', cursor: 'pointer', color: 'red' }} />
            </Tooltip>
          </Box>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center', gap: 2 }}>
          {!isEditing && showEditButton && (
            <Button variant="contained" onClick={() => setIsEditing(true)}>
              {authRole === 'coordinator' ? 'Editar imagen' : 'Editar'
              }
            </Button>
          )}

          {isEditing && (canEditFields || canEditImage) && (
            <>
              <Button variant="contained" color="primary" onClick={handleSave} disabled={isSaveDisabled}>
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleCancel} disabled={saving}>
                Cancelar
              </Button>
            </>
          )}
        </Box>
      </Box>
    </>
  );
};

export default UserDetailsPage;
