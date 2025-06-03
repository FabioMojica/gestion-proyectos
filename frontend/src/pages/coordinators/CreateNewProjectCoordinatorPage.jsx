import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Avatar,
  Input,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Switch,
  Tooltip
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  InfoOutlined,
  ContentCopy,
  Refresh
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { confirm } from 'material-ui-confirm';
import { createCoordinatorApi } from '../../api/auth';

const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePassword = (password) =>
  /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password);

const generateSecurePassword = () => {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const getRand = (chars) => chars[Math.floor(Math.random() * chars.length)];

  let password = '';
  password += getRand(upper);
  password += getRand(lower);
  password += getRand(numbers);
  password += getRand(symbols);

  for (let i = 4; i < 12; i++) {
    const all = upper + lower + numbers + symbols;
    password += getRand(all);
  }

  return password.split('').sort(() => 0.5 - Math.random()).join('');
};

const CreateNewProjectCoordinatorPage = () => {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailValid, setEmailValid] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordValid, setPasswordValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const isFormValid =
    name.trim() !== '' &&
    emailValid &&
    passwordValid;

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (image) URL.revokeObjectURL(image);
      setImage(URL.createObjectURL(file));
      setImageFile(file);
    }
  };

  const handleCancel = () => {
    confirm({
      title: "Cancelar creación",
      description: "¿Está seguro que desea cancelar la creación del coordinador?",
      confirmationText: "Sí, cancelar",
      cancellationText: "No",
    })
      .then((result) => {
        if (result.confirmed) {
          navigate(-1);
        }
      })
      .catch(() => { });
  };

  const handleCreateCoordinator = async () => {
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('role', 'coordinator');
      formData.append('state', isActive ? 'habilitado' : 'deshabilitado');
      if (imageFile) formData.append('file', imageFile);
      await createCoordinatorApi(formData);
      navigate('/coordinadores');
    } catch (error) {
      alert(error.message || 'Error al crear coordinador');
    }
  };

  const handleGeneratePassword = () => {
    const newPass = generateSecurePassword();
    setPassword(newPass);
    setPasswordValid(true);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2, p: 4 }}>
      <Typography variant="h4" align="center">Crear Nuevo Coordinador</Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar src={image} sx={{ width: 64, height: 64 }} />
        <label htmlFor="upload-image">
          <Input
            accept="image/*"
            id="upload-image"
            type="file"
            sx={{ display: 'none' }}
            onChange={handleImageChange}
          />
          <Button variant="outlined" component="span">
            Subir Imagen (Opcional)
          </Button>
        </label>
      </Box>

      <TextField
        label="Nombre del Coordinador"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        fullWidth
      />

      <TextField
        label="Correo Electrónico"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setEmailValid(validateEmail(e.target.value));
        }}
        error={email.length > 0 && !emailValid}
        helperText={!emailValid && email.length > 0 ? 'Correo inválido' : ''}
        required
        fullWidth
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title="Copiar">
                <IconButton onClick={() => handleCopy(email)} edge="end">
                  <ContentCopy />
                </IconButton>
              </Tooltip>
            </InputAdornment>
          )
        }}
      />

      <TextField
        label="Contraseña"
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setPasswordValid(validatePassword(e.target.value));
        }}
        error={password.length > 0 && !passwordValid}
        helperText={
          !passwordValid && password.length > 0
            ? 'Mínimo 8 caracteres, una mayúscula, un número, un símbolo'
            : ''
        }
        required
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

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              color="primary"
            />
          }
          label={
            <Typography sx={{ color: isActive ? 'green' : 'red', fontWeight: 'bold' }}>
              {isActive ? 'Habilitado' : 'Deshabilitado'}
            </Typography>
          }
          sx={{ mt: 1 }}
        />
        <Tooltip
          title="Si crea una cuenta con estado deshabilitado, el nuevo usuario solo podrá ver los proyectos a los que ha sido asignado pero no podrá editarlos"
          arrow
          placement="right"
        >
          <IconButton sx={{ color: 'red' }}>
            <InfoOutlined />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!isFormValid}
          onClick={handleCreateCoordinator}
        >
          Crear Coordinador
        </Button>
      </Box>
    </Box>
  );
};

export default CreateNewProjectCoordinatorPage;
