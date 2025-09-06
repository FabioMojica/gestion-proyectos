import { useState, useEffect, useMemo } from 'react';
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
    CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { fetchAllOperationalProjects } from '../../api/operationalProjects';
import { formatDateTime } from '../../utils/formatDateTime';
import { useAuth } from '../../contexts/AuthProvider';
import { useToast } from '../../contexts/ToastContext';
import RenderAvatar from '../../components/RenderAvatar';
import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import { Tooltip } from '@mui/material';

const ProjectsPage = () => {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('alphabetical-asc');
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const addToast = useToast();

    const { user } = useAuth();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const data = await fetchAllOperationalProjects();
                console.log("data", data);
                //setProjects(data);
                setProjects(data.map(p => ({
                    ...p,
                    integrations: p.integrations || []   // si no viene, lo inicializa vacío
                })));

            } catch (error) {
                addToast({ type: "error", message: "Error obteniendo los proyectos. Inténtalo de nuevo más tarde." })
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const filteredProjects = useMemo(() => {
        let result = projects.filter(project =>
            project.name.toLowerCase().includes(search.toLowerCase())
        );

        switch (filter) {
            case 'alphabetical-asc':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'alphabetical-desc':
                result.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'created-recent':
                result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'created-old':
                result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'updated-recent':
                result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
                break;
            case 'updated-old':
                result.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
                break;
            case 'responsibles-asc':
                result.sort((a, b) => a.responsables.length - b.responsables.length);
                break;
            case 'responsibles-desc':
                result.sort((a, b) => b.responsables.length - a.responsables.length);
                break;
        }

        return result;
    }, [search, filter, projects]);

    const handleProjectClick = (id) => {
        navigate(`/proyectos/${id}`);
    };

    const handleCreateProject = () => {
        navigate('/proyectos/nuevoProyecto');
    };

    const renderProjectAvatar = (project, index) => {
        return (
            <RenderAvatar
                image={project?.image}
                fallbackText={project?.name || "Proyecto"}
                size={56}
                alt={project?.name || "avatar proyecto"}
                type="project"
            />
        )
    };


    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">
                    {user?.role === 'admin' ? 'Proyectos' : 'Proyectos Asignados'}
                </Typography>

                {user?.role === 'admin' && (
                    <Button variant="contained" color="primary" onClick={handleCreateProject}>
                        Crear nuevo proyecto
                    </Button>
                )}
            </Box>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                    label="Buscar proyecto"
                    variant="outlined"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    fullWidth
                />

                <FormControl sx={{ minWidth: 240 }}>
                    <InputLabel>Ordenar por</InputLabel>
                    <Select
                        value={filter}
                        label="Ordenar por"
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <MenuItem value="alphabetical-asc">Alfabético A-Z</MenuItem>
                        <MenuItem value="alphabetical-desc">Alfabético Z-A</MenuItem>
                        <MenuItem value="created-recent">Más recientes (creación)</MenuItem>
                        <MenuItem value="created-old">Más antiguos (creación)</MenuItem>
                        <MenuItem value="updated-recent">Actualización más reciente</MenuItem>
                        <MenuItem value="updated-old">Actualización más antigua</MenuItem>
                        <MenuItem value="responsibles-asc">Responsables (menos a más)</MenuItem>
                        <MenuItem value="responsibles-desc">Responsables (más a menos)</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <CircularProgress />
                </Box>
            ) : filteredProjects.length === 0 ? (
                <Typography
                    variant="h6"
                    color="textSecondary"
                    sx={{ mt: 4, textAlign: 'center' }}
                >
                    {user?.role === 'admin'
                        ? 'No se encontraron proyectos registrados.'
                        : user?.role === 'coordinator'
                            ? 'No se te asignó ningún proyecto.'
                            : 'No tienes proyectos disponibles.'}
                </Typography>

            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                    {filteredProjects.map((project, index) => (
                        <Card key={index} variant="outlined">
                            <CardActionArea onClick={() => handleProjectClick(project.id)}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
                                        {renderProjectAvatar(project, index)}
                                        <Box>
                                            <Typography variant="h6">{project.name}</Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, mr: 2 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Responsables:
                                            </Typography>
                                            <Typography variant="body2">
                                                {project.responsables.length}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Integraciones:
                                            </Typography>
                                            {project.integrations.length === 0 ? (
                                                <Typography variant="body2">-</Typography>
                                            ) : (
                                                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, maxWidth: 200 }}>
                                                    {project.integrations.map((integration) => {
                                                        let IconComponent = null;
                                                        if (integration.platform === 'github') IconComponent = GitHubIcon;
                                                        if (integration.platform === 'facebook') IconComponent = FacebookIcon;
                                                        if (integration.platform === 'instagram') IconComponent = InstagramIcon;
                                                        if (integration.platform === 'twitter') IconComponent = TwitterIcon;

                                                        return IconComponent ? (
                                                            <Tooltip key={integration.id} title={integration.name}>
                                                                <IconComponent fontSize="medium" />
                                                            </Tooltip>
                                                        ) : null;
                                                    })}
                                                </Box>
                                            )}
                                        </Box>


                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Creado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.createdAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.createdAt).time}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                                Actualizado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.updatedAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.updatedAt).time}
                                            </Typography>
                                        </Box>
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

export default ProjectsPage;
