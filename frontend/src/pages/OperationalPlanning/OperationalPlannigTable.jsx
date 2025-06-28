import { useState, useEffect } from 'react';
import { Box, Divider, Paper, Typography, IconButton, TextField, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useConfirm } from 'material-ui-confirm';
import { Menu, MenuItem, FormControl, Autocomplete, Tooltip } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { LoadingButton } from '@mui/lab';

import ObjectiveItem from './components/objective/ObjetiveItem';
import IndicatorItem from './components/indicator/IndicatorItem';
import TeamItem from './components/team/TeamItem';
import ResourceItem from './components/resource/ResourceItem';
import BudgetItem from './components/budget/BudgetItem';
import PeriodItem from './components/period/PeriodItem';

import { fetchAllOperationalProjects, fetchOperationalPlanOfProject, saveOperationalRowsApi, deleteOperationalPlanning } from '../../api/operationalProjects';
import { isRowEmpty, toNullableNumber } from '../../utils/rowsFuncions';
import { useToast } from '../../contexts/ToastContext';
import RenderAvatar from '../../components/RenderAvatar';
import DeleteOperationalPlanningTableDialog from './components/DeleteOperationalPlanningTableDialog';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router-dom';

const OperationalPlanningTable = ({ projectId, onProjectIdChange }) => {
    const navigate = useNavigate();
    const confirm = useConfirm();
    const addToast = useToast();
    const [rows, setRows] = useState([]);
    const [hoveredRow, setHoveredRow] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);


    const handleProjectChange = (newId) => {
        if (onProjectIdChange) {
            onProjectIdChange(Number(newId));
        }

        if (!newId) {
            setRows([]);
            setInitialRows([]);
        }
    };

    const [loadingProjectsList, setLoadingProjectsList] = useState(false);
    const [loadingProjectDetails, setLoadingProjectDetails] = useState(false);
    const [projects, setProjects] = useState([]);
    const [saving, setSaving] = useState(false);
    const [initialRows, setInitialRows] = useState([]);
    const [hasLoadError, setHasLoadError] = useState(false);

    useEffect(() => {
        if (!projectId) {
            setRows([]);
            setInitialRows([]);
            return;
        }

        const fetchProjectDetails = async () => {
            setLoadingProjectDetails(true);
            try {
                const res = await fetchOperationalPlanOfProject(projectId);
                const transformedRows = res.map(row => ({
                    id: row.id,
                    objective: row.objective || '',
                    indicator: {
                        quantity: row.indicator_amount || '',
                        concept: row.indicator_concept || ''
                    },
                    team: row.team || [],
                    resource: row.resources || [],
                    budget: {
                        amount: row.budget_amount || '',
                        description: row.budget_description || ''
                    },
                    period: {
                        start: row.period_start || '',
                        end: row.period_end || ''
                    },
                }));
                setRows(transformedRows);
                setInitialRows(transformedRows);
                setHasLoadError(false);
            } catch (error) {
                addToast({ type: 'error', message: 'Error al cargar el proyecto. Inténtalo de nuevo más tarde' });
                console.error("Error al cargar proyecto", error);
                setHasLoadError(true);
            } finally {
                setLoadingProjectDetails(false);
            }
        };
        fetchProjectDetails();
    }, [projectId]);

    useEffect(() => {
        const fetchProjects = async () => {
            setLoadingProjectsList(true);
            try {
                const res = await fetchAllOperationalProjects();
                setProjects(res);
            } catch (error) {
                addToast({ type: 'error', message: 'Error al cargar lista de proyectos. Inténtalo de nuevo más tarde.' });
            } finally {
                setLoadingProjectsList(false);
            }
        };
        fetchProjects();
    }, []);

    // Objetivos oooooooooooooooooooooooooooooooooooooooooooooooooo
    const handleUpdateObjetiveItem = (index, key, newText) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, [key]: newText } : row
            )
        );
    };

    const handleDeleteObjetiveItem = (index, key) => {
        confirm({
            title: "Borrar objetivo",
            description: "¿Está seguro que desea borrar el contenido de este objetivo?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => {
            });
    };
    // ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo
    // Indicadores iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
    const handleUpdateIndicatorItem = (index, key, newText) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, [key]: newText } : row
            )
        );
    };

    const handleDeleteIndicatorItem = (index, key) => {
        confirm({
            title: "Borrar indicador",
            description: "¿Está seguro que desea borrar el contenido de este indicador?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => {
            });
    };
    // iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii
    // Equipo eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
    const handleUpdateTeamItem = (index, newTeamMembers) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, team: newTeamMembers } : row
            )
        );
    };
    const handleDeleteTeamItem = (index, key) => {
        confirm({
            title: "Borrar equipo",
            description: "¿Está seguro que desea borrar el contenido de este equipo?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: [] } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
    // Recursos rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr
    const handleUpdateResourceItem = (index, newResource) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, resource: newResource } : row
            )
        );
    };
    const handleDeleteResourceItem = (index, key) => {
        confirm({
            title: "Borrar recursos",
            description: "¿Está seguro que desea borrar el contenido de este recurso?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: [] } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr
    // Presupuesto ppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    const handleUpdateBudgetItem = (index, newBudget) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, budget: newBudget } : row
            )
        );
    };

    const handleDeleteBudgetItem = (index, key) => {
        confirm({
            title: "Borrar presupuesto",
            description: "¿Está seguro que desea borrar el contenido de este presupuesto?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    // Periodo ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    const handleUpdatePeriodItem = (index, newPeriod) => {
        setRows(prev =>
            prev.map((row, i) =>
                i === index ? { ...row, period: newPeriod } : row
            )
        );
    };

    const handleDeletePeriodItem = (index, key) => {
        confirm({
            title: "Borrar periodo",
            description: "¿Está seguro que desea borrar el contenido de este periodo?",
            confirmationText: "Sí, borrar",
            cancellationText: "No",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev =>
                        prev.map((row, i) =>
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp


    const handleAddRow = () => {
        if (!projectId) return;
        setRows(prev => [
            ...prev,
            {
                objective: '',
                indicator: { quantity: '', concept: '' },
                team: [],
                resource: [],
                budget: { amount: '', description: '' },
                period: { start: '', end: '' },
            },
        ]);
    };

    const handleDeleteRow = () => {
        confirm({
            title: "Eliminar fila",
            description: "¿Estás seguro que deseas borrar esta fila? Si la elimina y NO presiona guardar tabla podrá recuperar la fila resfrescando la página. Pero si presiona guardar tabla borrará la fila permanentemente",
            confirmationText: "Sí, borrar",
            cancellationText: "Cancelar",
        })
            .then((result) => {
                if (result.confirmed === true) {
                    setRows(prev => prev.filter((_, i) => i !== contextMenu.rowIndex));
                    setContextMenu(null);
                } else {
                    setContextMenu(null);
                }
            })
            .catch(() => { setContextMenu(null); });
    };

    const handleContextMenu = (event, index) => {
        event.preventDefault();
        setContextMenu(
            contextMenu === null
                ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4, rowIndex: index }
                : null,
        );
    };

    const handleMouseEnter = (index) => {
        setHoveredRow(index);
    };

    const handleMouseLeave = () => {
        setHoveredRow(null);
    };

    const columns = [
        {
            title: 'Objetivo',
            key: 'objective',
            component: (props) => (
                <ObjectiveItem
                    {...props}
                    onUpdate={(newText) =>
                        handleUpdateObjetiveItem(props.index, 'objective', newText)
                    }
                    onDelete={() =>
                        handleDeleteObjetiveItem(props.index, 'objective')
                    }
                />
            ),
        },
        {
            title: 'Indicador',
            key: 'indicator',
            component: (props) => (
                <IndicatorItem
                    {...props}
                    onUpdate={(newText) =>
                        handleUpdateIndicatorItem(props.index, 'indicator', newText)
                    }
                    onDelete={() =>
                        handleDeleteIndicatorItem(props.index, 'indicator')
                    }
                />
            ),
        },
        {
            title: 'Equipo',
            key: 'team',
            component: (props) => (
                <TeamItem
                    {...props}
                    onUpdate={(newTeamMembers) =>
                        handleUpdateTeamItem(props.index, newTeamMembers)
                    }
                    onDelete={() =>
                        handleDeleteTeamItem(props.index, 'team')
                    }
                />
            ),
        },
        {
            title: 'Recursos',
            key: 'resource',
            component: (props) => (
                <ResourceItem
                    {...props}
                    onUpdate={(newResource) =>
                        handleUpdateResourceItem(props.index, newResource)
                    }
                    onDelete={() =>
                        handleDeleteResourceItem(props.index, 'resource')
                    }
                />
            ),
        },
        {
            title: 'Presupuesto',
            key: 'budget',
            component: (props) => (
                <BudgetItem
                    {...props}
                    onUpdate={(newBudget) =>
                        handleUpdateBudgetItem(props.index, newBudget)
                    }
                    onDelete={() =>
                        handleDeleteBudgetItem(props.index, 'budget')
                    }
                />
            ),
        },
        {
            title: 'Periodo',
            key: 'period',
            component: (props) => (
                <PeriodItem
                    {...props}
                    onUpdate={(newPeriod) =>
                        handleUpdatePeriodItem(props.index, newPeriod)
                    }
                    onDelete={() =>
                        handleDeletePeriodItem(props.index, 'period')
                    }
                />
            ),
        },
    ];

    const hasChanges = () => {
        return JSON.stringify(rows) !== JSON.stringify(initialRows);
    };


    const handleSave = async () => {
        if (rows.some(row => isRowEmpty(row))) {
            addToast({ type: 'error', message: 'No se puede guardar: hay filas vacías.' });
            return;
        }

        const formatRow = (row) => ({
            id: row.id || null,
            objective: row.objective || null,
            indicator_amount: toNullableNumber(row.indicator.quantity),
            indicator_concept: row.indicator.concept ? row.indicator.concept.trim() : null,
            team: Array.isArray(row.team) ? row.team : [],
            resources: Array.isArray(row.resource) ? row.resource : [],
            budget_amount: toNullableNumber(row.budget.amount),
            budget_description: row.budget.description || null,
            period_start: row.period.start || null,
            period_end: row.period.end || null,
        });

        const formattedRows = rows.map(formatRow);
        const formattedInitialRows = initialRows.map(formatRow);

        const initialMap = new Map(formattedInitialRows.map(row => [row.id, row]));
        const currentMap = new Map(formattedRows.map(row => [row.id, row]));

        const rowsToCreate = formattedRows.filter(row => !row.id);
        const rowsToUpdate = formattedRows.filter(row => {
            if (!row.id) return false;
            const initial = initialMap.get(row.id);
            return JSON.stringify(initial) !== JSON.stringify(row);
        });
        const rowsToDelete = formattedInitialRows.filter(row => !currentMap.has(row.id));

        setSaving(true);
        try {
            const response = await saveOperationalRowsApi(projectId, {
                create: rowsToCreate,
                update: rowsToUpdate,
                delete: rowsToDelete.map(r => r.id),
            });

            const updatedRows = response.map(row => ({
                id: row.id,
                objective: row.objective,
                indicator: {
                    quantity: row.indicator_amount,
                    concept: row.indicator_concept,
                },
                team: row.team,
                resource: row.resources,
                budget: {
                    amount: row.budget_amount,
                    description: row.budget_description,
                },
                period: {
                    start: row.period_start,
                    end: row.period_end,
                },
            }));

            setInitialRows(updatedRows);
            setRows(updatedRows);

            addToast({ type: 'success', message: 'Plan operativo guardado correctamente.' });
        } catch (error) {
            addToast({ type: 'error', message: 'Ocurrió un error al guardar el plan opertivo. Inténtalo de nuevo más tarde' });
            console.error("Error al guardar filas", error);
        } finally {
            setSaving(false);
        }
    };


    if (loadingProjectDetails) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (hasLoadError) {
        return null;
    }

    const handleDeleteOperationalPlanningTable = async () => {
        try {
            await deleteOperationalPlanning(projectId);
            setRows([]);
            setInitialRows([]);
            addToast({ type: 'success', message: 'Planificación operativa del proyecto eliminada correctamente.'});
        } catch (err) {
            addToast({ type: 'error', message: 'Error al eliminar la planificación operativa del proyecto. Inténtalo de nuevo más tarde.'});
            console.error("Error al eliminar la planificación operativa del proyecto:", err);
        }
    }

    return (
        <>
            <Box sx={{ width: '100%', overflowX: 'auto', padding: 1, border: 1, borderColor: "rgba(0, 0, 0, 0.12)", padding: 1, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', flex: 'row', justifyContent: 'space-between', gap: 2, marginBottom: 2 }}>
                    <Box sx={{ display: 'flex', flex: 'row', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                        <FormControl sx={{ minWidth: 250 }}>
                            {(!loadingProjectsList && projects.length > 0) ? (
                                <Autocomplete
                                    options={projects}
                                    getOptionLabel={(option) => option.name || ""}
                                    value={projects.find(p => p.id === Number(projectId)) || null}
                                    onChange={(event, newValue) => {
                                        const newId = newValue ? newValue.id : "";
                                        handleProjectChange(newId);
                                    }}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Selecciona un proyecto" placeholder="Buscar proyecto..." />
                                    )}
                                />
                            ) : (
                                <TextField label="Proyecto" placeholder="Cargando proyectos..." disabled />
                            )}
                        </FormControl>
                        {projectId && (() => {
                            const selectedProject = projects.find(p => p.id === Number(projectId));
                            if (!selectedProject) return null;
                            return (
                                <Tooltip title="Ir a la vista del proyecto" arrow>
                                    <IconButton onClick={() => navigate(`/proyectos/${projectId}`)}>
                                        <RenderAvatar
                                            image={selectedProject.image}
                                            fallbackText={selectedProject.name}
                                            size={56}
                                            type="project"
                                        />
                                    </IconButton>
                                </Tooltip>
                            );
                        })()}
                        
                        {projectId && initialRows.length > 0 && (
                            <Tooltip title="Eliminar plan operativo">
                                <IconButton
                                    color="error"
                                    onClick={() => setDeleteDialogOpen(true)}
                                    sx={{ ml: 1 }}
                                >
                                    <DeleteOutlineIcon />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>

                    {projectId && hasChanges() && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 2, mr: 1, gap: 1 }}>
                            <Tooltip title="Tiene cambios no guardados pendientes...">
                                <WarningAmberIcon
                                    sx={{ color: 'orange', fontSize: 20, cursor: 'default' }}
                                    aria-label="Advertencia: Cambios no guardados"
                                />
                            </Tooltip>
                            <LoadingButton
                                onClick={handleSave}
                                loading={saving}
                                variant="contained"
                                color="primary"
                                size="large"
                                sx={{
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 'bold',
                                    px: 4,
                                    boxShadow: '0 4px 10px rgba(25, 118, 210, 0.3)',
                                    '&:hover': {
                                        boxShadow: '0 6px 14px rgba(25, 118, 210, 0.5)',
                                    }
                                }}
                            >
                                Guardar tabla
                            </LoadingButton>
                        </Box>
                    )}
                </Box>
                <Divider sx={{ mb: 1 }} />
                {rows.length === 0 && !loadingProjectDetails && projectId ? (
                    <Box
                        sx={{
                            width: '100%',
                            minHeight: 200,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: '#f9f9f9',
                            border: '2px dashed #ccc',
                            borderRadius: 2,
                            py: 4,
                            my: 2,
                        }}
                    >
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            Sin plan operativo registrado
                        </Typography>
                        <Tooltip title="Crear nuevo plan operativo">
                            <IconButton
                                color="primary"
                                onClick={handleAddRow}
                                sx={{
                                    mt: 1,
                                    border: '2px dashed #1976d2',
                                    borderRadius: '50%',
                                    width: 60,
                                    height: 60,
                                    '&:hover': {
                                        backgroundColor: 'rgba(25, 118, 210, 0.1)',
                                    },
                                }}
                            >
                                <AddIcon sx={{ fontSize: 32 }} />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ) : (
                    projectId && (
                        <>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                {columns.map(({ title, key, component: Component }) => (
                                    <Paper
                                        key={key}
                                        sx={{ minWidth: 200, padding: 2, boxShadow: 3, borderRadius: 2 }}
                                    >
                                        <Box
                                            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}
                                        >
                                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                                {title}
                                            </Typography>
                                        </Box>
                                        <Divider sx={{ mb: 1 }} />
                                        {rows.map((row, index) => (
                                            <Box
                                                key={index}
                                                onMouseEnter={() => handleMouseEnter(index)}
                                                onMouseLeave={handleMouseLeave}
                                                onContextMenu={(e) => handleContextMenu(e, index)}
                                                sx={{
                                                    backgroundColor: hoveredRow === index ? 'rgba(0, 0, 255, 0.2)' : 'transparent',
                                                    borderRadius: 1,
                                                    padding: 0.5,
                                                    transition: 'background-color 0.2s',
                                                    cursor: 'pointer',
                                                    height: 180,
                                                    marginBottom: 1
                                                }}
                                            >
                                                <Component
                                                    value={row[key]}
                                                    index={index}
                                                    sx={{ height: "100%", overflow: 'auto' }}
                                                />
                                            </Box>
                                        ))}
                                    </Paper>
                                ))}
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                                <Tooltip
                                    title="Añadir fila"
                                    arrow
                                    componentsProps={{
                                        tooltip: {
                                            sx: {
                                                fontSize: '0.8rem',
                                                backgroundColor: 'rgba(0,0,0,0.75)',
                                                color: 'white',
                                                px: 2,
                                                py: 0.5
                                            },
                                        },
                                    }}
                                >
                                    <IconButton
                                        onClick={handleAddRow}
                                        color="primary"
                                        sx={{
                                            borderRadius: '50%',
                                            width: 50,
                                            height: 50,
                                            padding: 0,
                                            '&:hover': {
                                                backgroundColor: 'rgba(25, 118, 210, 0.15)',
                                                borderRadius: '50%',
                                            },
                                        }}
                                    >
                                        <AddIcon />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </>
                    ))}
            </Box>

            <Menu
                open={contextMenu !== null}
                onClose={() => setContextMenu(null)}
                anchorReference="anchorPosition"
                anchorPosition={
                    contextMenu !== null
                        ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
                        : undefined
                }
            >
                <MenuItem onClick={handleDeleteRow}>Eliminar fila</MenuItem>
            </Menu>

            <DeleteOperationalPlanningTableDialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                project={projects.find(p => p.id === Number(projectId))}
                onDeletePlan={handleDeleteOperationalPlanningTable}
            />
        </>
    );
};

export default OperationalPlanningTable;
