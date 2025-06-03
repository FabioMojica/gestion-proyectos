import React, { useState } from 'react';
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
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { confirm } from 'material-ui-confirm';

const mockResponsables = [
    { id: 1, name: 'Juan' },
    { id: 2, name: 'María' },
    { id: 3, name: 'Pedro' },
    { id: 4, name: 'Laura' },
    { id: 5, name: 'Sofía' },
    { id: 6, name: 'Carlos' },
    { id: 7, name: 'Juan' },
    { id: 8, name: 'Akie' },
    { id: 9, name: 'Ake' },
    { id: 10, name: 'Aka' },
];

const CreateNewProjectPage = () => {
    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [responsables, setResponsables] = useState([]);
    const [search, setSearch] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);

    const isFormValid = name.trim() !== '' && description.trim() !== '';

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(URL.createObjectURL(file));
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

    const handleCreateProject = () => {
        console.log({
            image,
            name,
            description,
            responsables
        });
        navigate('/proyectos');
    };

    const handleOpenSelect = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseSelect = () => {
        setAnchorEl(null);
        setSearch('');
    };

    const open = Boolean(anchorEl);

    const filteredResponsables = mockResponsables.filter((res) =>
        res.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleToggleResponsable = (res) => {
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
                    PaperProps={{ sx: { width: 300, p: 2 } }}
                >
                    <Box sx={{ display: 'flex', mb: 1, alignItems: 'center' }}>
                        <TextField
                            size="small"
                            autoFocus
                            placeholder="Buscar responsables"
                            fullWidth
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <IconButton onClick={handleCloseSelect} sx={{ ml: 1 }}>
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
                                    onClick={() => handleToggleResponsable(res)}
                                    sx={{ userSelect: 'none' }}
                                >
                                    <Checkbox checked={responsables.some(r => r.id === res.id)} />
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
