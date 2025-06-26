import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Button,
    TextField,
    Typography,
    Input,
    IconButton,
    InputAdornment,
    Tooltip,
    MenuItem
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    InfoOutlined,
    ContentCopy,
    Refresh
} from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import { confirm } from 'material-ui-confirm';
import { createUserApi } from '../../api/auth';
import { validateEmail, validatePassword, generateSecurePassword } from '../../utils/createUserUtils';
import { stateColors } from '../../utils/stateColors';
import RenderAvatar from '../../generalcomponents/RenderAvatar';
import { useToast } from '../../contexts/ToastContext';


const CreateNewUserPage = () => {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [emailValid, setEmailValid] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordValid, setPasswordValid] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('coordinator');
    const [state, setState] = useState('habilitado');


    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);

    const fileInputRef = useRef(null);

    const addToast = useToast();


    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const isFormValid =
        firstName.trim() !== '' &&
        lastName.trim() !== '' &&
        emailValid &&
        passwordValid;


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
            const previewUrl = URL.createObjectURL(file);
            setImageFile(file);
            setImagePreview(previewUrl);
        }
    };

    const handleRemoveImage = () => {
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
        setImageFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = null;
        }
    };



    const handleCancel = () => {
        confirm({
            title: "Cancelar creación",
            description: "¿Está seguro que desea cancelar la creación del usuario?",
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

    const handleCreateUser = async () => {
        try {
            const formData = new FormData();
            formData.append('firstName', firstName.trim());
            formData.append('lastName', lastName.trim());
            formData.append('email', email.trim());
            formData.append('password', password.trim());
            formData.append('role', role);
            formData.append('state', state);
            if (imageFile) formData.append('file', imageFile);
            await createUserApi(formData);
            addToast({
                type: 'success',
                message: 'Usuario creado exitosamente.',
            });

            navigate('/usuarios');

        } catch (error) {
            if (error.message === 'El correo ya está registrado') {
                addToast({ type: 'error', message: 'El correo electrónico ya tiene una cuenta. Intenténtalo de nuevo con otro correo' });
            } else {
                console.log(error);
                addToast({ type: 'error', message: 'Error al crear el usuario. Inténtelo de nuevo más tarde.' });
            }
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
            <Typography variant="h4" align="center">Crear Nuevo Usuario</Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative' }}>
                <Box sx={{ position: 'relative', width: 120, height: 120 }}>

                    <RenderAvatar
                        image={imagePreview}
                        firstName={firstName}
                        lastName={lastName}
                        size={120}
                        alt={(`${firstName} ${lastName}`) || "avatar"}
                        type="user"
                    />

                    {imagePreview && (
                        <IconButton
                            size="small"
                            onClick={handleRemoveImage}
                            sx={{
                                position: 'absolute',
                                bottom: 4,
                                right: 4,
                                backgroundColor: 'white',
                                border: '1px solid #ccc',
                                '&:hover': { backgroundColor: 'error.main', color: 'white' },
                            }}
                            aria-label="borrar imagen"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>


                <label htmlFor="upload-image">
                    <Input
                        accept="image/*"
                        id="upload-image"
                        type="file"
                        sx={{ display: 'none' }}
                        onChange={handleImageChange}
                        inputRef={fileInputRef}
                    />
                    <Button variant="outlined" component="span">
                        {imagePreview ? 'Cambiar Imagen' : 'Subir Imagen (Opcional)'}
                    </Button>

                </label>
            </Box>


            <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                    label="Nombre"
                    value={firstName}
                    // onChange={(e) => {
                    //     const val = e.target.value;
                    //     if (/^[a-zA-ZÀ-ÿ\s]*$/.test(val) && val.length <= 30) {
                    //         setFirstName(val);
                    //     }
                    // }}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (
                            val.length <= 30 &&
                            /^[a-zA-ZÀ-ÿ\s]*$/.test(val) &&
                            !val.startsWith(' ')  // bloqueo explícito de espacio al inicio
                        ) {
                            setFirstName(val);
                        }
                    }}
                    required
                    fullWidth
                    inputProps={{ maxLength: 30 }}
                />
                <TextField
                    label="Apellido"
                    value={lastName}

                    onChange={(e) => {
                        const val = e.target.value;
                        if (
                            val.length <= 30 &&
                            /^[a-zA-ZÀ-ÿ\s]*$/.test(val) &&
                            !val.startsWith(' ')
                        ) {
                            setLastName(val);
                        }
                    }}
                    required
                    fullWidth
                    inputProps={{ maxLength: 30 }}
                />
            </Box>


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
                inputProps={{ maxLength: 30 }}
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
                        ? 'Sin espacios, mínimo 8 caracteres, una mayúscula, un número, un símbolo'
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
                <TextField
                    label="Rol"
                    name="role"
                    select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    fullWidth
                    margin="normal"

                >
                    <MenuItem value="coordinator">Coordinador de Proyecto</MenuItem>
                    <MenuItem value="admin">Administrador</MenuItem>
                </TextField>

                <TextField
                    label="Estado"
                    name="state"
                    select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    fullWidth
                    margin="normal"
                    sx={{
                        '& .MuiSelect-select': {
                            color: stateColors[state] || 'inherit',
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
                        bgcolor: stateColors[state] || 'transparent',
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


            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                <Button variant="outlined" color="secondary" onClick={handleCancel}>
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={!isFormValid}
                    onClick={handleCreateUser}
                >
                    Crear Usuario
                </Button>
            </Box>
        </Box>
    );
};

export default CreateNewUserPage;
