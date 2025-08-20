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
    Button,
    CircularProgress,
    Tooltip
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GroupIcon from '@mui/icons-material/Group';
import { useNavigate } from 'react-router-dom';
import { fetchAllUsers } from '../../api/users';
import { formatDateTime } from '../../utils/formatDateTime';
import { stateColors } from '../../utils/stateColors';
import RenderAvatar from '../../components/RenderAvatar';
import { useAuth } from '../../contexts/AuthProvider';
import { useToast } from '../../contexts/ToastContext';

const placeholderImages = [
    'https://source.unsplash.com/random/100x100?sig=11',
    'https://source.unsplash.com/random/100x100?sig=12',
    'https://source.unsplash.com/random/100x100?sig=13',
    'https://source.unsplash.com/random/100x100?sig=14',
];


const UsersPage = () => {
    const [search, setSearch] = useState('');
    const [stateFilter, setStateFilter] = useState('todos');
    const [sortFilter, setSortFilter] = useState('alphabeticalAsc');
    const [roleFilter, setRoleFilter] = useState('todos');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const addToast = useToast();
    const { user } = useAuth();

    useEffect(() => {
        fetchAllUsers()
            .then(data => {
                setUsers(data);
            })
            .catch((err) => {
                addToast({ type: 'error', message: 'Error obteniendo usuarios. Inténtalo de nuevo más tarde.' })
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredUsers = useMemo(() => {
        let list = users.map((user, i) => ({
            ...user,
            fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
            image: user.image_url || placeholderImages[i % placeholderImages.length],
            assignedProjects: user.projectCount || 0,
            createdAt: user.createdAt || user.created_at,
            updatedAt: user.updatedAt || user.updated_at,
            state: (user.state || 'habilitado').toLowerCase(),
            role: (user.role || 'user').toLowerCase(),
        }));

        list = list.filter(c =>
            c.fullName.toLowerCase().includes(search.toLowerCase())
        );

        if (stateFilter !== 'todos') {
            list = list.filter(c => c.state === stateFilter.toLowerCase());
        }

        if (roleFilter !== 'todos') {
            list = list.filter(c => c.role === roleFilter.toLowerCase());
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
    }, [search, stateFilter, sortFilter, roleFilter, users]);


    // const filteredUsers = useMemo(() => {
    //     let list = users.map((user, i) => ({
    //         ...user,
    //         fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
    //         image: user.image_url || placeholderImages[i % placeholderImages.length],
    //         assignedProjects: user.projectCount || 0,
    //         createdAt: user.createdAt || user.created_at,
    //         updatedAt: user.updatedAt || user.updated_at,
    //         state: user.state || 'habilitado',
    //         role: user.role?.toLowerCase() || 'user',
    //     }));

    //     list = list.filter(c =>

    //         c.fullName.toLowerCase().includes(search.toLowerCase())
    //     );

    //     if (stateFilter !== 'todos') {
    //         list = list.filter(c => c.state === stateFilter);
    //     }

    //     if (roleFilter !== 'todos') {
    //         list = list.filter(c => c.role === roleFilter);
    //     }


    //     switch (sortFilter) {
    //         case 'alphabeticalAsc':
    //             list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    //             break;
    //         case 'alphabeticalDesc':
    //             list.sort((a, b) => b.fullName.localeCompare(a.fullName));
    //             break;
    //         case 'creationAsc':
    //             list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    //             break;
    //         case 'creationDesc':
    //             list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    //             break;
    //         case 'updateAsc':
    //             list.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
    //             break;
    //         case 'updateDesc':
    //             list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    //             break;
    //         default:
    //             break;
    //     }

    //     return list;
    // }, [search, stateFilter, sortFilter, users]);

    const handleUserClick = (email) => {
        navigate(`/usuario/${encodeURIComponent(email)}`);
    };

    const handleCreateUser = () => {
        navigate('/usuarios/nuevoUsuario');
    };

    const renderUserAvatar = (user) => (

        <RenderAvatar
            image={user?.image_url}
            firstName={user.firstName}
            lastName={user.lastName}
            size={32}
            alt={(user && `${user.firstName} ${user.lastName}`) || "avatar"}
            type="user"
        />
    );

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Usuarios</Typography>

                {user?.role === 'admin' && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleCreateUser}
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            Añadir nuevo usuario
                        </Button>
                    </Box>
                )}
            </Box>


            <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
                <TextField
                    label="Buscar usuarios"
                    variant="outlined"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    sx={{ flexGrow: 1, minWidth: 240 }}
                />

                {user?.role === 'admin' && (
                    <FormControl sx={{ minWidth: 180 }}>
                        <InputLabel>Filtrar por estado</InputLabel>
                        <Select
                            value={stateFilter}
                            label="Filtrar por estado"
                            onChange={e => setStateFilter(e.target.value)}
                        >
                            <MenuItem value="todos">Todos</MenuItem>
                            <MenuItem value="habilitado">Habilitados</MenuItem>
                            <MenuItem value="deshabilitado">Deshabilitados</MenuItem>
                            <MenuItem value="eliminado">Eliminados</MenuItem>
                        </Select>
                    </FormControl>
                )}

                <FormControl sx={{ minWidth: 220 }}>
                    <InputLabel>Ordenar por</InputLabel>
                    <Select value={sortFilter} label="Ordenar por" onChange={e => setSortFilter(e.target.value)}>
                        <MenuItem value="alphabeticalAsc">Nombre A → Z</MenuItem>
                        <MenuItem value="alphabeticalDesc">Nombre Z → A</MenuItem>
                        <MenuItem value="creationAsc">Más antiguos primero</MenuItem>
                        <MenuItem value="creationDesc">Más recientes primero</MenuItem>
                        <MenuItem value="updateAsc">Actualizados hace más tiempo</MenuItem>
                        <MenuItem value="updateDesc">Actualizados recientemente</MenuItem>

                    </Select>
                </FormControl>

                <FormControl sx={{ minWidth: 220 }}>
                    <InputLabel>Filtrar por rol</InputLabel>
                    <Select value={roleFilter} label="Filtrar por rol" onChange={e => setRoleFilter(e.target.value)}>
                        <MenuItem value="todos">Todos</MenuItem>
                        <MenuItem value="admin">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AdminPanelSettingsIcon fontSize="small" color="primary" />
                                Solo Administradores
                            </Box>
                        </MenuItem>
                        <MenuItem value="coordinator">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <GroupIcon fontSize="small" color="secondary" />
                                Solo Coordinadores
                            </Box>
                        </MenuItem>
                    </Select>
                </FormControl>

            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                    <CircularProgress />
                </Box>
            ) : filteredUsers.length === 0 ? (
                <Box sx={{ textAlign: 'center', mt: 10 }}>
                    <Typography variant="h6" color="textSecondary">
                        Sin usuarios encontrados
                    </Typography>
                </Box>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {filteredUsers.map((user, index) => (
                        <Card key={index} variant="outlined">
                            <CardActionArea onClick={() => handleUserClick(user?.email)}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
                                        {renderUserAvatar(user, index)}
                                        <Box>
                                            <Typography variant="h6" sx={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                                                {user.fullName}
                                            </Typography>
                                            <Typography variant="body2" color="textSecondary">
                                                {user.email}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '60%', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Proyectos asignados:
                                            </Typography>
                                            <Typography variant="body2">
                                                {user.assignedProjects}
                                            </Typography>
                                        </Box>


                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Creado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(user.createdAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(user.createdAt).time}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Actualizado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(user.updatedAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(user.updatedAt).time}
                                            </Typography>
                                        </Box>


                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                                            {(user.role === 'admin' || user.role === 'coordinator') && (
                                                <Tooltip title={user.role === 'admin' ? 'Administrador' : 'Coordinador'}>
                                                    <Box sx={{ ml: 0.5, display: 'flex', alignItems: 'center' }}>
                                                        {user.role === 'admin' ? (
                                                            <AdminPanelSettingsIcon fontSize="small" color="primary" />
                                                        ) : (
                                                            <GroupIcon fontSize="small" color="secondary" />
                                                        )}
                                                    </Box>
                                                </Tooltip>
                                            )}

                                        </Box>


                                        <Box
                                            sx={{
                                                width: 16,
                                                height: 16,
                                                marginRight: 2,
                                                borderRadius: '50%',
                                                bgcolor: stateColors[user.state] || 'grey',
                                                ml: 2,
                                                boxShadow: `0 0 6px ${stateColors[user.state] || 'grey'}`,
                                            }}
                                            title={user.state.charAt(0).toUpperCase() + user.state.slice(1)}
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

export default UsersPage;
