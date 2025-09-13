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
import styles from './styles/ProjectsPage.module.css';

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
                setProjects(data.map(p => ({
                    ...p,
                    integrations: p.integrations || []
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
        <div className={styles.pageContainer}>
            <div className={styles.header}>
                <Typography variant="h4">
                    {user?.role === 'admin' ? 'Proyectos' : 'Proyectos Asignados'}
                </Typography>

                {user?.role === 'admin' && (
                    <Button variant="contained" color="primary" onClick={handleCreateProject}>
                        Crear nuevo proyecto
                    </Button>
                )}
            </div>

            <div className={styles.filters}>
                <TextField
                    label="Buscar proyecto"
                    variant="outlined"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    fullWidth
                />

                <FormControl className={styles.selectFilter}>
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
            </div>

            {loading ? (
                <div className={styles.loadingContainer}>
                    <CircularProgress />
                </div>
            ) : filteredProjects.length === 0 ? (
                <Typography
                    variant="h6"
                    color="textSecondary"
                    className={styles.emptyMessage}
                >
                    {user?.role === 'admin'
                        ? 'No se encontraron proyectos registrados.'
                        : user?.role === 'coordinator'
                            ? 'No se te asignó ningún proyecto.'
                            : 'No tienes proyectos disponibles.'}
                </Typography>
            ) : (
                <div className={styles.projectList}>
                    {filteredProjects.map((project, index) => (
                        <Card key={index} variant="outlined">
                            <CardActionArea onClick={() => handleProjectClick(project.id)}>
                                <CardContent className={styles.projectCardContent}>
                                    <div className={styles.projectInfo}>
                                        {renderProjectAvatar(project, index)}
                                        <div>
                                            <Typography variant="h6">{project.name}</Typography>
                                        </div>
                                    </div>

                                    <div className={styles.projectMeta}>
                                        <div className={styles.metaColumn}>
                                            <Typography variant="body2" className={styles.metaLabel}>
                                                Responsables:
                                            </Typography>
                                            <Typography variant="body2">
                                                {project.responsables.length}
                                            </Typography>
                                        </div>

                                        <div className={styles.metaColumn}>
                                            <Typography variant="body2" className={styles.metaLabel}>
                                                Integraciones:
                                            </Typography>
                                            {project.integrations.length === 0 ? (
                                                <Typography variant="body2">-</Typography>
                                            ) : (
                                                <div className={styles.integrationIcons}>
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
                                                </div>
                                            )}
                                        </div>

                                        <div className={styles.metaColumn}>
                                            <Typography variant="body2" className={styles.metaLabel}>
                                                Creado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.createdAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.createdAt).time}
                                            </Typography>
                                        </div>

                                        <div className={styles.metaColumn}>
                                            <Typography variant="body2" className={styles.metaLabel}>
                                                Actualizado:
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.updatedAt).date}
                                            </Typography>
                                            <Typography variant="body2">
                                                {formatDateTime(project.updatedAt).time}
                                            </Typography>
                                        </div>
                                    </div>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectsPage;
