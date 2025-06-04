import React, { useState, useMemo, useEffect } from 'react';
import {
    Box,
    TextField,
    Select,
    MenuItem,
    Card,
    CardContent,
    Typography,
    InputLabel,
    FormControl,
    CardActionArea,
    Avatar,
    Button,
    CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchCoordinators } from '../../api/users';

const placeholderImages = [
    'https://source.unsplash.com/random/100x100?sig=11',
    'https://source.unsplash.com/random/100x100?sig=12',
    'https://source.unsplash.com/random/100x100?sig=13',
    'https://source.unsplash.com/random/100x100?sig=14',
];

const stateColors = {
    habilitado: '#4caf50',
    deshabilitado: '#f44336',
    eliminado: '#9e9e9e',
};

const ProjectCoordinatorsPage = () => {
    const [search, setSearch] = useState('');
    const [stateFilter, setStateFilter] = useState('todos');
    const [sortFilter, setSortFilter] = useState('alphabeticalAsc');
    const [coordinators, setCoordinators] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCoordinators()
            .then(data => {
                console.log(data)
                setCoordinators(data);
            })
            .catch(err => console.error('Error fetching coordinators:', err))
            .finally(() => setLoading(false));
    }, []);

    const filteredCoordinators = useMemo(() => {
        let list = coordinators.map((coordinator, i) => ({
            ...coordinator,
            fullName: coordinator.name,
            image: coordinator.image_url || placeholderImages[i % placeholderImages.length],
            assignedProjects: coordinator.projectCount || 0,
            createdAt: coordinator.createdAt || coordinator.created_at,
            updatedAt: coordinator.updatedAt || coordinator.updated_at,
            state: coordinator.state || 'habilitado',
        }));

        list = list.filter(c =>
            c.fullName.toLowerCase().includes(search.toLowerCase())
        );

        if (stateFilter !== 'todos') {
            list = list.filter(c => c.state === stateFilter);
        }

        switch (sortFilter) {
            case 'alphabeticalAsc':
                list.sort((a, b) => a.fullName.localeCompare(b.fullName));
                break;
            case 'alphabeticalDesc':
                list.sort((a, b) => b.fullName.localeCompare(a.fullName));
                break;
            case 'creationAsc':
                list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'creationDesc':
                list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'updateAsc':
                list.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
                break;
            case 'updateDesc':
                list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
                break;
            default:
                break;
        }

        return list;
    }, [search, stateFilter, sortFilter, coordinators]);

    const handleCoordinatorClick = (email) => {
        navigate(`/usuario/${encodeURIComponent(email)}`);
    };

    const handleCreateCoordinator = () => {
        navigate('/coordinadores/nuevoCoordinador');
    };

    const formatDateTime = (dateString) => {
        const d = new Date(dateString);
        const pad = (n) => n.toString().padStart(2, '0');
        const date = d.toLocaleDateString();
        const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        return `${date} ${time}`;
    };

    const renderCoordinatorAvatar = (coordinator, index) => {
        const baseUrl = import.meta.env.VITE_API_URL || "";
        const hasImage = coordinator.image && coordinator.image !== "";

        if (hasImage) {
            const isAbsoluteUrl = coordinator.image.startsWith('http');
            const fullImageUrl = isAbsoluteUrl ? coordinator.image : baseUrl + coordinator.image;

            return (
                <Avatar
                    src={fullImageUrl}
                    alt={coordinator.fullName}
                    sx={{ width: 56, height: 56 }}
                />
            );
        } else {
            return (
                <Avatar
                    sx={{ width: 56, height: 56, bgcolor: "#455a64", fontSize: 24, fontWeight: "bold" }}
                >
                    {coordinator.fullName?.charAt(0).toUpperCase() || "U"}
                </Avatar>
            );
        }
    };

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Coordinadores de Proyecto</Typography>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleCreateCoordinator}
                        sx={{ whiteSpace: 'nowrap' }}
                    >
                        Añadir nuevo coordinador
                    </Button>
                </Box>
            </Box>


            <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
                <TextField
                    label="Buscar coordinador"
                    variant="outlined"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    sx={{ flexGrow: 1, minWidth: 240 }}
                />
                <FormControl sx={{ minWidth: 180 }}>
                    <InputLabel>Filtrar por estado</InputLabel>
                    <Select value={stateFilter} label="Filtrar por estado" onChange={e => setStateFilter(e.target.value)}>
                        <MenuItem value="todos">Todos</MenuItem>
                        <MenuItem value="habilitado">Habilitados</MenuItem>
                        <MenuItem value="deshabilitado">Deshabilitados</MenuItem>
                        <MenuItem value="eliminado">Eliminados</MenuItem>
                    </Select>
                </FormControl>
                <FormControl sx={{ minWidth: 220 }}>
                    <InputLabel>Ordenar por</InputLabel>
                    <Select value={sortFilter} label="Ordenar por" onChange={e => setSortFilter(e.target.value)}>
                        <MenuItem value="alphabeticalAsc">Alfabético ascendente</MenuItem>
                        <MenuItem value="alphabeticalDesc">Alfabético descendente</MenuItem>
                        <MenuItem value="creationAsc">Fecha creación ascendente</MenuItem>
                        <MenuItem value="creationDesc">Fecha creación descendente</MenuItem>
                        <MenuItem value="updateAsc">Fecha actualización ascendente</MenuItem>
                        <MenuItem value="updateDesc">Fecha actualización descendente</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                    <CircularProgress />
                </Box>
            ) : filteredCoordinators.length === 0 ? (
                <Box sx={{ textAlign: 'center', mt: 10 }}>
                    <Typography variant="h6" color="textSecondary">
                        Sin coordinadores
                    </Typography>
                </Box>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {filteredCoordinators.map((coordinator, index) => (
                        <Card key={index} variant="outlined">
                            <CardActionArea onClick={() => handleCoordinatorClick(coordinator?.email)}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
                                        {renderCoordinatorAvatar(coordinator, index)}
                                        <Box>
                                            <Typography variant="h6" sx={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                                                {coordinator.fullName}
                                            </Typography>
                                            <Typography variant="body2" color="textSecondary">
                                                {coordinator.email}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '60%', alignItems: 'center' }}>
                                        <Typography variant="body2">Proyectos asignados: {coordinator.assignedProjects}</Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', textAlign: 'right', minWidth: 170 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Creado: {formatDateTime(coordinator.createdAt)}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                                Actualizado: {formatDateTime(coordinator.updatedAt)}
                                            </Typography>
                                        </Box>
                                        <Box
                                            sx={{
                                                width: 16,
                                                height: 16,
                                                marginRight: 2,
                                                borderRadius: '50%',
                                                bgcolor: stateColors[coordinator.state] || 'grey',
                                                ml: 2,
                                                boxShadow: `0 0 6px ${stateColors[coordinator.state] || 'grey'}`,
                                            }}
                                            title={coordinator.state.charAt(0).toUpperCase() + coordinator.state.slice(1)}
                                        />
                                    </Box>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default ProjectCoordinatorsPage;
