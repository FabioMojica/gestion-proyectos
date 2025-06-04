import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    TextField,
    Typography,
    Avatar,
    Input,
    FormControl,
    Chip,
    Checkbox,
    ListItemText,
    Popover,
    IconButton,
    MenuItem,
    RadioGroup,
    FormControlLabel,
    Radio,
    Select,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { confirm } from 'material-ui-confirm';

import { fetchAllUsers } from '../../api/users';
import { createOperationalProject } from '../../api/operationalProjects';

const stateColors = {
    habilitado: '#4caf50',
    deshabilitado: '#f44336',
    eliminado: '#9e9e9e',
};

const CreateNewProjectPage = () => {
    const navigate = useNavigate();
    const [allUsers, setAllUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);

    const [image, setImage] = useState(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [responsables, setResponsables] = useState([]);
    const [search, setSearch] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);
    const [filterState, setFilterState] = useState('todos');

    const isFormValid = name.trim() !== '' && description.trim() !== '';

    useEffect(() => {
        const loadUsers = async () => {
            setLoadingUsers(true);
            try {
                const data = await fetchAllUsers();
                console.log(data)
                setAllUsers(data);
            } catch (error) {
                console.error('Error cargando usuarios:', error);
            } finally {
                setLoadingUsers(false);
            }
        };

        loadUsers();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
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
            formData.append('name', name);
            formData.append('description', description);
            if (responsables.length > 0) {
                responsables.forEach((r, index) => {
                    formData.append(`responsibles[${index}]`, r.id);
                });
            }
            if (image) {
                formData.append('file', image);
            }

            const newProject = await createOperationalProject(formData);

            console.log(newProject);

            navigate('/proyectos');
        } catch (error) {
            console.error('Error al crear proyecto:', error);
        }
    };



    const handleOpenSelect = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseSelect = () => {
        setAnchorEl(null);
        setSearch('');
    };

    const open = Boolean(anchorEl);

    const filteredResponsables = allUsers.filter((res) => {
        const matchesSearch = res.name.toLowerCase().includes(search.toLowerCase());
        const matchesState =
            filterState === 'todos' ? true : res.state === filterState;

        return matchesSearch && matchesState;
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
        <Box sx={{ maxWidth: 600, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2, p: 4 }}>
            <Typography variant="h4" align="center">Crear Nuevo Proyecto</Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

                <Avatar src={image ? URL.createObjectURL(image) : ''} sx={{ width: 64, height: 64 }} />
                <label htmlFor="upload-image">
                    <Input
                        accept="image/*"
                        id="upload-image"
                        type="file"
                        sx={{ display: 'none' }}
                        onChange={handleImageChange}
                    />
                    <Button variant="outlined" component="span">
                        Subir Imagen
                    </Button>
                </label>
            </Box>

            <TextField
                label="Nombre del Proyecto"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                fullWidth
            />

            <TextField
                label="Descripción"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                multiline
                rows={2}
                fullWidth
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
                                    label={res.name}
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

                        <IconButton onClick={handleCloseSelect}>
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
                                    <Checkbox checked={responsables.some(r => r.id === res.id)} disabled={res.state === 'eliminado'} />
                                    <ListItemText primary={res.name} />
                                </MenuItem>
                            ))
                        )}
                    </Box>
                </Popover>
            </FormControl>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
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
        </Box>
    );
};

export default CreateNewProjectPage;
