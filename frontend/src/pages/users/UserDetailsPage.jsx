import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  CircularProgress,
  TextField,
  Button,
  MenuItem,
  IconButton,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  InfoOutlined,
  ContentCopy,
  Refresh,
} from '@mui/icons-material';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { fetchUserByEmail, updateUser } from '../../api/users.js';
import { formatDateTime } from '../../utils/formatDateTime.js';
import { useToast } from '../../contexts/ToastContext.jsx';
import { validateEmail } from '../../utils/createUserUtils.js';
import { stateColors } from '../../utils/stateColors.js';
import { mapRole } from '../../utils/mapRole.js';
import RenderAvatar from '../../components/RenderAvatar.jsx';
import { useAuth } from '../../contexts/AuthProvider.jsx';
import { validatePassword, generateSecurePassword } from '../../utils/createUserUtils.js';
import DeleteUserDialog from './components/DeleteUserDialog.jsx';

const UserDetailsPage = () => {
  const { user: authUser, updateUserContext, logoutUser } = useAuth();

  const addToast = useToast();
  const navigate = useNavigate();
  const { email } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordValid, setPasswordValid] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [localImage, setLocalImage] = useState(null);
  const fileInputRef = useRef(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchUserByEmail(email)
      .then((data) => {
        setUser(data);
        setEditData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          role: data.role || '',
          email: data.email || '',
          image_url: data.image_url || '',
          state: data.state || 'habilitado',
        });
        setLocalImage(null);
        setIsEditing(false);
      })
      .catch(() => {
        addToast({ type: 'error', message: 'Error al cargar el usuario. Inténtalo de nuevo más tarde.' });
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

  const authRole = authUser?.role;

  const isAdmin = authRole === 'admin';
  const isCoordinator = authRole === 'coordinator';

  const isOwnProfile = authUser?.email === user.email;
  const isUserAdmin = user?.role === 'admin';
  const isUserCoordinator = user?.role === 'coordinator';

  const isAdminEditingSelf = isAdmin && isOwnProfile;
  const isAdminEditingCoordinator = isAdmin && isUserCoordinator;

  const canEditFields = isAdminEditingSelf || isAdminEditingCoordinator;

  const canEditImage =
    (isAdmin && (isAdminEditingSelf || isAdminEditingCoordinator)) ||
    (isCoordinator && isOwnProfile);


  const showEditButton = canEditFields || canEditImage;


  const handleChange = (e) => {
    const { name, value } = e.target;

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
      if (key === 'image_url') {
        if (localImage) {
          changed['file'] = localImage;
        } else if ((user.image_url && !editData.image_url) || (editData.image_url !== user.image_url)) {
          changed['image_url'] = '';
        }
        continue;
      }

      if (['firstName', 'lastName', 'email'].includes(key)) {
        const trimmedEdit = editData[key].trim();
        const trimmedUser = (user[key] || '').trim();
        if (trimmedEdit !== trimmedUser) {
          changed[key] = trimmedEdit;
        }
      } else {
        if (editData[key] !== user[key]) {
          changed[key] = editData[key];
        }
      }
    }

    return changed;
  };

  const handleSave = async () => {
    setSaving(true);

    if (!editData.firstName || !editData.lastName || !editData.email) {
      addToast({ type: 'error', message: 'Los campos Nombre, Apellido y correo electrónico son obligatorios.' });
      setSaving(false);
      return;
    }

    const changedData = getChangedFields();

    if (password && passwordValid) {
      changedData.password = password;
    }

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

      const editedSelf = authUser?.email === user.email;

      if (editedSelf) {
        const selfSensitiveChanged =
          changedData.email || changedData.password || changedData.role || changedData.state;

        if (selfSensitiveChanged) {
          addToast({
            type: 'warning',
            message: 'Tu sesión ha sido cerrada por un cambio en tu perfil. Vuelve a iniciar sesión.',
          });

          logoutUser();
          return;
        } else {
          updateUserContext(updatedUser);
        }
      }

      setEditData({
        firstName: updatedUser.firstName || '',
        lastName: updatedUser.lastName || '',
        role: updatedUser.role || '',
        email: updatedUser.email || '',
        image_url: updatedUser.image_url || '',
        state: updatedUser.state || 'habilitado',
      });
      setLocalImage(null);
      setIsEditing(false);
      setPassword('');

      addToast({
        type: 'success',
        message: 'Usuario actualizado correctamente.',
        ...(authUser?.email !== user.email && {
          action: (
            <Button
              onClick={() => navigate('/usuarios')}
              sx={{
                color: '#fff',
                textDecoration: 'underline',
                textTransform: 'none',
              }}
            >
              Ir a usuarios
            </Button>
          ),
        }),
      });

      if (editData.email !== email) {
        navigate(`/usuario/${encodeURIComponent(editData.email)}`, { replace: true });
      }

    } catch (error) {

      if (error.response) {
        if (error.response.data?.message === "El email ya está en uso por otro usuario") {
          addToast({
            type: 'error',
            message: 'El email ya está en uso por otro usuario del sistema. Inténtalo de nuevo con otro email.'
          });
        } else {
          addToast({
            type: 'error',
            message: 'Ocurrió un error al actualizar el usuario. Inténtalo de nuevo más tarde.'
          });
        }
      } else if (error.request) {
        addToast({
          type: 'error',
          message: 'No se pudo conectar con el servidor. Verifica tu conexión o intenta más tarde.'
        });
      } else {
        addToast({
          type: 'error',
          message: 'Error inesperado al actualizar el usuario. Inténtalo de nuevo más tarde.'
        });
      }
    } finally {
      setSaving(false);
    }
  };
  const handleCancel = () => {
    setEditData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role || '',
      email: user.email || '',
      image_url: user.image_url || '',
      state: user.state || 'habilitado',
    });
    setPassword('');
    setLocalImage(null);
    setIsEditing(false);
    setEmailError('');
  };
  const handleGeneratePassword = () => {
    const newPass = generateSecurePassword();
    setPassword(newPass);
    setPasswordValid(true);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const changedFields = getChangedFields();
  const isPasswordValidForSave = password.length > 0 && passwordValid;

  const isSaveDisabled =
    !isEditing ||
    saving ||
    (Object.keys(changedFields).length === 0 && !isPasswordValidForSave) ||
    !!emailError;

  return (
    <>
      {authRole === 'admin' && !isEditing && (isAdminEditingSelf || isAdminEditingCoordinator) && (
        <Tooltip title="Eliminar usuario">
          <IconButton
          data-cy="btn-delete-user"
            color="error"
            onClick={() => setDeleteDialogOpen(true)}
            sx={{
              position: 'fixed',
              top: 82,
              left: 16,
              zIndex: 10,
              backgroundColor: '#fff',
              boxShadow: 3,
              '&:hover': {
                backgroundColor: '#fdd',
              },
            }}
          >
            <DeleteOutlineIcon />
          </IconButton>
        </Tooltip>
      )}

      {!isEditing && showEditButton && (canEditFields || canEditImage) && (
        <Tooltip title={authRole === 'coordinator' ? 'Editar imagen' : 'Editar usuario'} placement='right'>
          <IconButton
            color="error"
            sx={{
              backgroundColor: '#fff',
              boxShadow: 3,
              '&:hover': {
                backgroundColor: '#fdd',
              },
              position: 'fixed',
              top: authRole === 'coordinator' ? 82 : 135,
              left: 16,
              zIndex: 10,
            }}
            onClick={() => {
              setLocalImage(null);
              setIsEditing(true);
            }}
          >
            <EditIcon fontSize="medium" />
          </IconButton>
        </Tooltip>
      )}

      <Box sx={{ p: 2, maxWidth: 600, mx: 'auto' }}>
        <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', mb: 1 }}>

          <RenderAvatar
            image={editData.image_url}
            localImage={localImage}
            firstName={editData.firstName}
            lastName={editData.lastName}
            size={120}
            alt={(`${editData.firstName} ${editData.lastName}`) || "avatar"}
            type="user"
          />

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
              <strong>Creado el: </strong> {`${formatDateTime(user.created_at).date} ${formatDateTime(user.created_at).time}`}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              <strong>Última actualización: </strong> {`${formatDateTime(user.updated_at).date} ${formatDateTime(user.updated_at).time}`}
            </Typography>
          </Box>

          {(
            authRole === 'coordinator' ||
            (authRole === 'admin' && user?.role === 'admin' && !isOwnProfile)
          ) && (
              <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <strong>Rol:</strong> {mapRole(user?.role)}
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
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                <strong>Proyectos asignados:</strong>
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', mb: 3 }}>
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
                      <RenderAvatar image={project.image_url} fallbackText={project.name} size={32} alt={project.name} type="project" />
                    </Box>
                  </Tooltip>
                ))}
              </Box>
            </>
          ) : (
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Este usuario no tiene proyectos asignados
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Nombre"
            value={editData.firstName}

            onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith(' ')) return;

              if (/^[a-zA-ZÀ-ÿ\s]*$/.test(val) && val.length <= 30) {
                setEditData(prev => ({ ...prev, firstName: val }));
              }
            }}
            InputProps={{
              readOnly: !canEditFields || !isEditing,
            }}
            required
            fullWidth
            inputProps={{ maxLength: 30, "data-cy": "input-firstName" }} 
          />

          <TextField
            label="Apellido"
            value={editData.lastName}
            onChange={(e) => {
              const val = e.target.value;

              if (val.startsWith(' ')) return;

              if (/^[a-zA-ZÀ-ÿ\s]*$/.test(val) && val.length <= 30) {
                setEditData(prev => ({ ...prev, lastName: val }));
              }
            }}
            InputProps={{
              readOnly: !canEditFields || !isEditing,
            }}
            required
            fullWidth
            inputProps={{ maxLength: 30, "data-cy": "input-lastName" }} 
          />
        </Box>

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
          inputProps={{ maxLength: 30, "data-cy": "input-Email" }} 
          error={!!emailError}
          helperText={emailError}
        />

        {(authRole === 'admin' && isEditing && canEditFields) && (
          <Box sx={{ display: 'flex', flexDirection: 'row' }}>
            <TextField
              label="Nueva contraseña"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                let newValue = e.target.value;
                if (newValue.includes(' ')) {
                  return;
                }
                setPassword(newValue);
                setPasswordValid(validatePassword(newValue));
              }}
              error={password.length > 0 && !passwordValid}
              helperText={
                !passwordValid && password.length > 0
                  ? 'Sin espacios, mínimo 8 caracteres, una mayúscula, un número, un símbolo'
                  : ''
              }
              required
              inputProps={{ maxLength: 20 }}
              fullWidth
              InputProps={{
                endAdornment: (
                  <>
                    <InputAdornment position="end">
                      <Tooltip title="Mostrar/ocultar">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                    <InputAdornment position="end">
                      <Tooltip title="Generar contraseña segura">
                        <IconButton onClick={handleGeneratePassword} edge="end">
                          <Refresh />
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                    <InputAdornment position="end">
                      <Tooltip title="Copiar contraseña">
                        <IconButton onClick={() => handleCopy(password)} edge="end">
                          <ContentCopy />
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  </>
                )
              }}
            />
            <Tooltip title="Si usted ingresa una contraseña válida al editar el usario y presiona guardar, reemplazará la anterior contraseña de este usuario">
              <InfoOutlined sx={{ ml: 1, mt: '16px', cursor: 'pointer', color: 'red' }} />
            </Tooltip>
          </Box>
        )}

        {authRole === 'admin' && canEditFields && (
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
              SelectProps={{
                renderValue: (selected) => {
                  if (selected === 'admin') return 'Administrador';
                  if (selected === 'coordinator') return 'Coordinador de Proyecto';
                  return selected;
                },
              }}
            >
              <MenuItem value="coordinator" sx={{ fontSize: '0.85rem' }}>
                Coordinador de Proyecto
              </MenuItem>

              <MenuItem
                value="admin"
                sx={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
              >
                Administrador
                <Tooltip
                  title="Advertencia: Si vuelve al usuario administrador ya no podrá editar ninguno de sus campos nunca más"
                  placement="right"
                >
                  <InfoOutlined sx={{ color: 'red', fontSize: 18 }} />
                </Tooltip>
              </MenuItem>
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

        {isEditing && (canEditFields || canEditImage) && (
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
            <Button variant="outlined" color="secondary" onClick={handleCancel} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              disabled={isSaveDisabled}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </Box >)}
      </Box>
      <DeleteUserDialog
        open={deleteDialogOpen}
        user={user}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
};

export default UserDetailsPage;
