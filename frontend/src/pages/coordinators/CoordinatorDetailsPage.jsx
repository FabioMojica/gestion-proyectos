import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Typography,
  Box,
  Avatar,
  CircularProgress,
  TextField,
  Button,
  MenuItem,
  IconButton,
  Link,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import { fetchCoordinatorByEmail, updateCoordinator } from '../../api/users';

const stateColors = {
  habilitado: '#4caf50',
  deshabilitado: '#f44336',
  eliminado: '#9e9e9e',
};

const ToastMessage = ({ type = 'success', message, onClose, children }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 5000); // Dar tiempo para animación antes de cerrar
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? '#1f8733' : '#d13212';
  const Icon = type === 'success' ? CheckCircleOutlineIcon : ErrorOutlineIcon;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1300,
        bgcolor: bgColor,
        color: '#fff',
        px: 3,
        py: 2,
        borderRadius: 2,
        display: visible ? 'flex' : 'none',
        alignItems: 'center',
        boxShadow: 3,
        minWidth: 300,
        maxWidth: '80%',
        transition: 'opacity 0.5s ease',
        opacity: visible ? 1 : 0,
      }}
    >
      <Icon sx={{ mr: 1 }} />
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="body1">{message}</Typography>
        {children && <Box mt={0.5}>{children}</Box>}
      </Box>
      <IconButton onClick={onClose} sx={{ color: '#fff', ml: 1 }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
};

const mapRole = (role) => {
  if (!role) return 'Desconocido';
  const r = role.toLowerCase();
  if (r === 'coordinator') return 'Coordinador';
  if (r === 'admin') return 'Administrador';
  return 'Desconocido';
};

const CoordinatorDetailsPage = () => {
  const navigate = useNavigate();
  const { email } = useParams();

  const [coordinator, setCoordinator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [localImage, setLocalImage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetchCoordinatorByEmail(email)
      .then((data) => {
        setCoordinator(data);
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
      .catch(() => setError('Error al cargar el coordinador'))
      .finally(() => setLoading(false));
  }, [email]);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!coordinator) {
    return (
      <Box sx={{ textAlign: 'center', mt: 10 }}>
        <Typography variant="h6" color="error">
          Coordinador no encontrado
        </Typography>
      </Box>
    );
  }

  const baseUrl = import.meta.env.VITE_API_URL || '';
  const imageUrl = localImage
    ? URL.createObjectURL(localImage)
    : coordinator.image_url
      ? coordinator.image_url.startsWith('http')
        ? coordinator.image_url
        : baseUrl + coordinator.image_url
      : null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
    setSuccessMsg(null);
    setError(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLocalImage(file);
      setEditData((prev) => ({ ...prev, image_url: '' }));
      setSuccessMsg(null);
      setError(null);
    }
  };

  const getChangedFields = () => {
    const changed = {};
    for (const key in editData) {
      if (key === 'image_url' && localImage) {
        console.log("true", localImage)
        changed['file'] = localImage;
        continue;
      }
      if (editData[key] !== coordinator[key]) {
        changed[key] = editData[key];
      }
    }
    return changed;
  };

  // const handleSave = async () => {
  //   setSaving(true);
  //   setError(null);
  //   setSuccessMsg(null);

  //   if (!editData.name || !editData.email) {
  //     setError('Los campos Nombre y Email son obligatorios.');
  //     setSaving(false);
  //     return;
  //   }

  //   const changedData = getChangedFields();
  //   if (Object.keys(changedData).length === 0) {
  //     setError('No hay cambios para guardar.');
  //     setSaving(false);
  //     return;
  //   }

  //   try {
  //     if (changedData.file) {
  //       const formData = new FormData();
  //       for (const key in changedData) {
  //         formData.append(key, changedData[key]);
  //       }
  //       await updateCoordinator(coordinator.email, formData);
  //     } else {
  //       await updateCoordinator(coordinator.email, changedData);
  //     }

  //     setSuccessMsg('Coordinador actualizado correctamente.');
  //     setCoordinator((prev) => ({ ...prev, ...changedData }));
  //     setLocalImage(null);
  //     setIsEditing(false);
  //   } catch {
  //     setError('Error al actualizar el coordinador.');
  //   } finally {
  //     setSaving(false);
  //   }
  // };



const handleSave = async () => {
  setSaving(true);
  setError(null);
  setSuccessMsg(null);

  if (!editData.name || !editData.email) {
    setError('Los campos Nombre y Email son obligatorios.');
    setSaving(false);
    return;
  }

  const changedData = getChangedFields();
  if (Object.keys(changedData).length === 0) {
    setError('No hay cambios para guardar.');
    setSaving(false);
    return;
  }

  try {
    if (changedData.file) {
      const formData = new FormData();
      for (const key in changedData) {
        formData.append(key, changedData[key]);
      }
      await updateCoordinator(coordinator.email, formData);
    } else {
      await updateCoordinator(coordinator.email, changedData);
    }

    // Volver a cargar los datos actualizados
    const updatedCoordinator = await fetchCoordinatorByEmail(editData.email); // usa el email nuevo, no el viejo
    setCoordinator(updatedCoordinator);
    setEditData({
      name: updatedCoordinator.name || '',
      role: updatedCoordinator.role || '',
      email: updatedCoordinator.email || '',
      image_url: updatedCoordinator.image_url || '',
      state: updatedCoordinator.state || 'habilitado',
    });
    setLocalImage(null);
    setIsEditing(false);
    setSuccessMsg('Coordinador actualizado correctamente.');

    // Si cambió el email, actualiza la URL
    if (editData.email !== email) {
      navigate(`/coordinadores/${editData.email}`, { replace: true });
    }

  } catch {
    setError('Error al actualizar el coordinador.');
  } finally {
    setSaving(false);
  }
};



  const handleCancel = () => {
    setEditData({
      name: coordinator.name || '',
      role: coordinator.role || '',
      email: coordinator.email || '',
      image_url: coordinator.image_url || '',
      state: coordinator.state || 'habilitado',
    });
    setLocalImage(null);
    setError(null);
    setSuccessMsg(null);
    setIsEditing(false);
  };

  const changedFields = getChangedFields();
  const isSaveDisabled = !isEditing || saving || Object.keys(changedFields).length === 0;

  return (
    <>
      {successMsg && (
        <ToastMessage
          type="success"
          message={successMsg}
          onClose={() => setSuccessMsg(null)}
        >
          <Link
            component={RouterLink}
            to="/coordinadores"
            sx={{ ml: 1, color: '#fff', textDecoration: 'underline', cursor: 'pointer' }}
          >
            Ir a coordinadores de proyectos
          </Link>
        </ToastMessage>
      )}

      {error && (
        <ToastMessage
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <Box sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
        <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto', mb: 1 }}>
          <Avatar
            src={imageUrl}
            alt={coordinator.name}
            sx={{ width: 120, height: 120 }}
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
          <Typography variant="body1">
            <strong>Rol: </strong> {mapRole(coordinator.role)}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Creado el: {new Date(coordinator.created_at).toLocaleString()}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Última actualización: {new Date(coordinator.updated_at).toLocaleString()}
          </Typography>
        </Box>

        <TextField
          label="Nombre"
          name="name"
          value={editData.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputProps={{
            readOnly: !isEditing,
          }}
        />

        <TextField
          label="Email"
          name="email"
          value={editData.email}
          onChange={handleChange}
          fullWidth
          margin="normal"
          InputProps={{
            readOnly: !isEditing,
          }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
          <TextField
            label="Estado"
            name="state"
            select
            value={editData.state}
            onChange={handleChange}
            fullWidth
            margin="normal"
            disabled={!isEditing}
            sx={{
              // Cambiar color del texto según estado seleccionado
              '& .MuiSelect-select': {
                color: stateColors[editData.state] || 'inherit',
              },
            }}
          >
            {Object.entries(stateColors).map(([key, color]) => (
              <MenuItem
                key={key}
                value={key}
                sx={{ color }}
              >
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </MenuItem>
            ))}
          </TextField>

          {/* Círculo de color */}
          <Box
            sx={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              bgcolor: stateColors[editData.state] || 'transparent',
              ml: 2,
              mt: '16px',
              border: '1px solid #ccc',
            }}
          />

          {/* Tooltip con explicación */}
          <Tooltip
            title={
              <Box sx={{ p: 1, fontSize: '0.9rem' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, flexShrink: 0, bgcolor: stateColors.habilitado, borderRadius: '50%', mr: 1 }} />
                  Habilitado: Acceso a lectura y edición de proyectos asignados
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, flexShrink: 0, bgcolor: stateColors.deshabilitado, borderRadius: '50%', mr: 1 }} />
                  Deshabilitado: Solo acceso a proyectos en modo lectura
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 12, height: 12, flexShrink: 0, bgcolor: stateColors.eliminado, borderRadius: '50%', mr: 1 }} />
                  Eliminado: Sin acceso al sistema (continúa en la base de datos)
                </Box>
              </Box>
            }
            placement="right"
          >
            <InfoOutlined sx={{ ml: 1, mt: '16px', cursor: 'pointer', color: 'red' }} />
          </Tooltip>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center', gap: 2 }}>
          {!isEditing ? (
            <Button variant="contained" onClick={() => setIsEditing(true)}>
              Editar
            </Button>
          ) : (
            <>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSave}
                disabled={isSaveDisabled}
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancelar
              </Button>
            </>
          )}
        </Box>
      </Box>
    </>
  );
};

export default CoordinatorDetailsPage;
