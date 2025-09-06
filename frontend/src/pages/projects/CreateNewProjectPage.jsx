import { useState, useEffect, useRef } from 'react';
import {
    Box,
    Button,
    TextField,
    Typography,
    FormControl,
    Chip,
    Checkbox,
    ListItemText,
    Popover,
    IconButton,
    MenuItem,
    Select,
    Input,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GroupIcon from '@mui/icons-material/Group';
import { useNavigate } from 'react-router-dom';
import { confirm } from 'material-ui-confirm';
import RenderAvatar from '../../components/RenderAvatar';
import ProjectIntegrations from './components/ProjectIntegrations';

import { fetchAllUsers } from '../../api/users';
import { createOperationalProject } from '../../api/operationalProjects';
import { useToast } from '../../contexts/ToastContext';
import { stateColors } from '../../utils/stateColors';

const roleIcon = (role) => {
    if (role === 'admin') { return <AdminPanelSettingsIcon fontSize="small" color="primary" /> }
    else { return <GroupIcon fontSize="small" color="action" />; }
};

const CreateNewProjectPage = () => {
    const navigate = useNavigate();
    const addToast = useToast();
    const [allUsers, setAllUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [responsables, setResponsables] = useState([]);
    const [search, setSearch] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);
    const [filterState, setFilterState] = useState('todos');
    const [filterRole, setFilterRole] = useState('todos');

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    const isFormValid = name.trim() !== '' && description.trim() !== '';

    const [integrationsSelected, setIntegrationsSelected] = useState({});

    useEffect(() => {
        const loadUsers = async () => {
            setLoadingUsers(true);
            try {
                const data = await fetchAllUsers();
                setAllUsers(data);
            } catch (error) {
                addToast({ type: 'error', message: 'Error al cargar los usuarios. Inténtalo de nuevo más tarde.' });
            } finally {
                setLoadingUsers(false);
            }
        };

        loadUsers();
    }, []);

    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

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
            description: "¿Está seguro que desea cancelar la creación del proyecto?",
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

    const handleCreateProject = async () => {
        try {
            const formData = new FormData();
            formData.append('name', name.trim());
            formData.append('description', description.trim());
            if (responsables.length > 0) {
                responsables.forEach((r, index) => {
                    formData.append(`responsibles[${index}]`, r.id);
                });
            }

            if (imageFile) {
                formData.append('file', imageFile);
            }

            Object.entries(integrationsSelected).forEach(([platform, proj]) => {
                if (proj) {
                    console.log(proj)
                    formData.append(`integrations[${platform}][id]`, proj.id);
                    formData.append(`integrations[${platform}][name]`, proj.name);
                    formData.append(`integrations[${platform}][url]`, proj.url);
                }
            });

            const newProject = await createOperationalProject(formData);

            addToast({
                type: 'success',
                message: 'Proyecto creado exitosamente.',
            });
            navigate('/proyectos');
        } catch (error) {
            addToast({ type: 'error', message: 'Error al crear el proyecto. Inténtalo de nuevo más tarde.' });
        }
    };

    const handleOpenSelect = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseSelect = () => {
        setAnchorEl(null);
        setSearch('');
        setFilterRole('todos');
        setFilterState('todos');
    };

    const open = Boolean(anchorEl);

    const filteredResponsables = allUsers.filter((res) => {
        const fullName = `${res.firstName} ${res.lastName}`.toLowerCase();
        const matchesSearch = fullName.includes(search.toLowerCase());

        const matchesState =
            filterState === 'todos' ? true : res.state === filterState;

        const matchesRole =
            filterRole === 'todos' ? true : res.role === filterRole;

        return matchesSearch && matchesState && matchesRole;
    });

    const handleToggleResponsable = (res) => {
        if (res.state === 'eliminado') return;

        const exists = responsables.some(r => r.id === res.id);
        if (exists) {
            setResponsables(prev => prev.filter(r => r.id !== res.id));
        } else {
            setResponsables(prev => [...prev, res]);
        }
    };

    return (
        <>
            {/* Botones flotantes */}
            <Box sx={{
                position: 'fixed',
                top: 80,
                right: 24,
                display: 'flex',
                gap: 2,
                zIndex: 1300 // alto para que quede sobre todo
            }}>
                <Button variant="outlined" color="secondary" onClick={handleCancel}>
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={!isFormValid}
                    onClick={handleCreateProject}
                >
                    Crear Proyecto
                </Button>
            </Box>


            <Box sx={{ maxWidth: 600, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2, p: 4 }}>

                <Typography variant="h4" align="center">Crear Nuevo Proyecto</Typography>

                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2, position: 'relative' }}>
                    <Box sx={{ display: 'flex', position: 'relative', width: 120, height: 120 }}>
                        <RenderAvatar
                            image={imagePreview}
                            fallbackText={name}
                            size={120}
                            alt={name || "avatar proyecto"}
                            type="project"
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

                <TextField
                    label="Nombre del Proyecto"
                    value={name}
                    onChange={(e) => setName(e.target.value.trimStart())}
                    required
                    fullWidth
                    inputProps={{ maxLength: 100 }}
                />

                <TextField
                    label="Descripción"
                    value={description}
                    onChange={(e) => setDescription(e.target.value.trimStart())}
                    required
                    multiline
                    rows={2}
                    fullWidth
                    inputProps={{ maxLength: 300 }}
                />

                <FormControl fullWidth>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            border: '1px solid rgba(0, 0, 0, 0.23)',
                            borderRadius: 1,
                            px: 1,
                            py: '6px',
                            cursor: 'pointer',
                            backgroundColor: 'background.paper',
                            '&:hover': {
                                borderColor: 'primary.main',
                            },
                        }}
                        onClick={handleOpenSelect}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 0.5,
                                flexGrow: 1,
                                minHeight: 36,
                            }}
                        >
                            {responsables.length === 0 ? (
                                <Typography color="text.secondary" sx={{ userSelect: 'none' }}>
                                    Seleccione responsables
                                </Typography>
                            ) : (
                                responsables.map((res) => (
                                    <Chip
                                        key={res.id}
                                        label={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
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
                                                        size={24}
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
                                                <Typography variant="body2" noWrap>{`${res.firstName} ${res.lastName}`}</Typography>
                                                {roleIcon(res.role)}
                                            </Box>
                                        }
                                        onDelete={(e) => {
                                            e.stopPropagation();
                                            handleToggleResponsable(res);
                                        }}
                                        size="small"
                                        sx={{ flexShrink: 0 }}
                                    />
                                ))
                            )}
                        </Box>

                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleOpenSelect(e);
                            }}
                        >
                            <AddIcon />
                        </IconButton>
                    </Box>
                    <Popover
                        open={open}
                        anchorEl={anchorEl}
                        onClose={handleCloseSelect}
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
                            <IconButton onClick={handleCloseSelect}>
                                <CloseIcon />
                            </IconButton>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Select
                                size="small"
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                                sx={{ flex: 1 }}
                            >
                                <MenuItem value="todos">Todos Roles</MenuItem>
                                <MenuItem value="admin">Admin</MenuItem>
                                <MenuItem value="coordinator">Coordinador</MenuItem>
                            </Select>

                            <Select
                                size="small"
                                value={filterState}
                                onChange={(e) => setFilterState(e.target.value)}
                                sx={{ flex: 1 }}
                            >
                                <MenuItem value="todos">Todos Estados</MenuItem>
                                <MenuItem value="habilitado">Habilitados</MenuItem>
                                <MenuItem value="deshabilitado">Deshabilitados</MenuItem>
                                <MenuItem value="eliminado">Eliminados</MenuItem>
                            </Select>
                        </Box>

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
                                        <Checkbox checked={responsables.some(r => r.id === res.id)} disabled={res.state === 'eliminado'} />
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

                </FormControl>

                <ProjectIntegrations
                    value={integrationsSelected}
                    onChange={setIntegrationsSelected}
                />

                
            </Box>
        </>
    );
};

export default CreateNewProjectPage;
