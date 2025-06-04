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

const ProjectsPage = () => {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('alphabetical-asc');
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const data = await fetchAllOperationalProjects();
                setProjects(data);
            } catch (error) {
                console.error('Error al cargar los proyectos:', error);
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

    const handleProjectClick = (projectName) => {
        navigate(`/proyectos/${encodeURIComponent(projectName)}`);
    };

    const handleCreateProject = () => {
        navigate('/proyectos/nuevoProyecto');
    };

    const formatDateTime = (dateString) => {
        console.log(dateString);

        const d = new Date(dateString);
        const pad = (n) => n.toString().padStart(2, '0');
        const date = d.toLocaleDateString();
        const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        return `${date} ${time}`;
    };

    const placeholderImages = [
        'https://source.unsplash.com/random/100x100?sig=21',
        'https://source.unsplash.com/random/100x100?sig=22',
        'https://source.unsplash.com/random/100x100?sig=23',
        'https://source.unsplash.com/random/100x100?sig=24',
    ];

    const renderProjectAvatar = (project, index) => {
        const baseUrl = import.meta.env.VITE_API_URL || "";
        const hasImage = project.image && project.image !== "";

        if (hasImage) {
            const isAbsoluteUrl = project.image.startsWith('http');
            const fullImageUrl = isAbsoluteUrl ? project.image : baseUrl + project.image;

            return (
                <Avatar
                    src={fullImageUrl}
                    alt={project.name}
                    sx={{ width: 56, height: 56 }}
                />
            );
        } else {
            return (
                <Avatar
                    sx={{ width: 56, height: 56, bgcolor: "#455a64", fontSize: 24, fontWeight: "bold" }}
                >
                    {project.name?.charAt(0).toUpperCase() || "P"}
                </Avatar>
            );
        }
    };


    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Proyectos</Typography>
                <Button variant="contained" color="primary" onClick={handleCreateProject}>
                    Crear nuevo proyecto
                </Button>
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
                <Typography variant="h6" color="textSecondary" sx={{ mt: 4, textAlign: 'center' }}>
                    No se encontraron proyectos registrados.
                </Typography>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                    {filteredProjects.map((project, index) => (
                        <Card key={index} variant="outlined">
                            <CardActionArea onClick={() => handleProjectClick(project.name)}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar src={project.image} alt={project.name} sx={{ width: 56, height: 56 }} />
                                        <Typography variant="h6">{project.name}</Typography>
                                    </Box> */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
                                        {renderProjectAvatar(project, index)}
                                        <Box>
                                            <Typography variant="h6">{project.name}</Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 5, mr: 2 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                            Responsables: {project.responsables.length}
                                        </Typography>

                                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                            Creado: {formatDateTime(project.createdAt)}
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                            Actualizado: {formatDateTime(project.updatedAt)}
                                        </Typography>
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
