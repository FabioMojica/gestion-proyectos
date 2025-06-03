import React, { useState, useMemo } from 'react';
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
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

// Placeholder aleatorios
const placeholderImages = [
    'https://source.unsplash.com/random/100x100?sig=1',
    'https://source.unsplash.com/random/100x100?sig=2',
    'https://source.unsplash.com/random/100x100?sig=3',
    'https://source.unsplash.com/random/100x100?sig=4',
];

// Datos simulados
const mockProjects = [
    {
        name: 'Alfa',
        createdAt: '2024-05-01',
        updatedAt: '2024-05-15',
        responsables: ['Juan', 'María'],
        image: null,
    },
    {
        name: 'Simi',
        createdAt: '2024-03-01',
        updatedAt: '2024-03-12',
        responsables: ['Laura', 'Sofía', 'Carlos'],
        image: null,
    },
    {
        name: 'BiciDatos',
        createdAt: '2024-03-01',
        updatedAt: '2024-03-12',
        responsables: ['Laura', 'Sofía', 'Carlos'],
        image: null,
    },
    {
        name: 'Nada',
        createdAt: '2021-02-10',
        updatedAt: '2024-04-20',
        responsables: ['Pedro'],
        image: 'https://source.unsplash.com/random/100x100?sig=99',
    },
    {
        name: 'Zeta',
        createdAt: '2024-03-01',
        updatedAt: '2024-03-12',
        responsables: ['Laura', 'Sofía', 'Carlos'],
        image: null,
    },
];

const ProjectsPage = () => {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('alphabetical');
    const navigate = useNavigate();

    const filteredProjects = useMemo(() => {
        let projects = mockProjects.map((project, i) => ({
            ...project,
            image: project.image || placeholderImages[i % placeholderImages.length],
        }));

        projects = projects.filter((project) =>
            project.name.toLowerCase().includes(search.toLowerCase())
        );

        if (filter === 'alphabetical') {
            projects.sort((a, b) => a.name.localeCompare(b.name));
        } else if (filter === 'creationDate') {
            projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }

        return projects;
    }, [search, filter]);

    const handleProjectClick = (projectName) => {
        navigate(`/proyectos/${encodeURIComponent(projectName)}`);
    };

    const handleCreateProject = () => {
        navigate('/proyectos/nuevoProyecto');
    };

    return (
        <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Proyectos</Typography>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleCreateProject}
                        sx={{ whiteSpace: 'nowrap' }}
                    >
                        Crear nuevo proyecto
                    </Button>
                </Box>
            </Box>


            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
                <TextField
                    label="Buscar proyecto"
                    variant="outlined"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    fullWidth
                />

                <FormControl sx={{ minWidth: 200 }}>
                    <InputLabel>Ordenar por</InputLabel>
                    <Select
                        value={filter}
                        label="Ordenar por"
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <MenuItem value="alphabetical">Orden alfabético</MenuItem>
                        <MenuItem value="creationDate">Fecha de creación</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filteredProjects.map((project, index) => (
                    <Card key={index} variant="outlined" sx={{ width: '100%' }}>
                        <CardActionArea onClick={() => handleProjectClick(project.name)}>
                            <CardContent
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
                                    <Avatar src={project.image} alt={project.name} sx={{ width: 56, height: 56 }} />
                                    <Typography variant="h6">{project.name}</Typography>
                                </Box>


                                <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', width: '60%' }}>
                                    <Typography variant="body2">
                                        Responsables: {project.responsables.length}
                                    </Typography>
                                    <Typography variant="body2">
                                        Creado: {new Date(project.createdAt).toLocaleDateString()}
                                    </Typography>
                                    <Typography variant="body2">
                                        Actualizado: {new Date(project.updatedAt).toLocaleDateString()}
                                    </Typography>
                                </Box>
                            </CardContent>

                        </CardActionArea>
                    </Card>
                ))}
            </Box>
        </Box>
    );
};

export default ProjectsPage;
