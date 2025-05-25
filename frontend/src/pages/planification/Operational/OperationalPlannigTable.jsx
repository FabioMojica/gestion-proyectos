import React, { useState } from 'react';
import { Box, Divider, Paper, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useConfirm } from 'material-ui-confirm';
import { Select, Menu, MenuItem, FormControl, InputLabel, Tooltip } from '@mui/material';

import ObjectiveItem from './ObjetiveItem';
import IndicatorItem from './IndicatorItem';
import TeamItem from './TeamItem';
import ResourceItem from './ResourceItem';
import BudgetItem from './BudgetItem';
import PeriodItem from './PeriodItem';

const OperationalPlanningTable = () => {
    const confirm = useConfirm();
    const [rows, setRows] = useState([]);
    const [hoveredRow, setHoveredRow] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    const [selectedProject, setSelectedProject] = useState('');

    // Objetivos oooooooooooooooooooooooooooooooooooooooooooooooooo
    const handleUpdateObjetiveItem = (index, key, newText) => {
        console.log(newText);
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

        console.log(newText);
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
        console.log(index, newTeamMembers)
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
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
    // Recursos rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr
    const handleUpdateResourceItem = (index, newResource) => {
        console.log(index, newResource)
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
                            i === index ? { ...row, [key]: '' } : row
                        )
                    );
                }
            })
            .catch(() => { });
    };
    // rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr
    // Presupuesto ppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    const handleUpdateBudgetItem = (index, newBudget) => {
        console.log(index, newBudget);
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
    // ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    // Periodo ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp
    const handleUpdatePeriodItem = (index, newPeriod) => {
        console.log(index, newPeriod);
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
            description: "¿Estás seguro que deseas borrar esta fila? Esta acción es irreversible.",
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

    return (
        <>
            <Box sx={{ width: '100%', overflowX: 'auto', padding: 1, border: 1, borderColor: "rgba(0, 0, 0, 0.12)", padding: 1, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', flex: 'row', justifyContent: 'space-between', gap: 2, marginBottom: 2 }}>
                    <Box sx={{ display: 'flex', flex: 'row', justifyContent: 'center', alignItems: 'center', gap: 1}}>
                        <Typography variant="h5" >
                            Planificación Operativa
                        </Typography>
                        <FormControl sx={{ minWidth: 250 }}>
                            <InputLabel id="project-select-label">Proyecto</InputLabel>
                            <Select
                                labelId="project-select-label"
                                value={selectedProject}
                                label="Proyecto"
                                onChange={(e) => setSelectedProject(e.target.value)}
                            >
                                <MenuItem value=""><em>No se eligió ningún proyecto</em></MenuItem>
                                <MenuItem value="proyecto1">Proyecto 1</MenuItem>
                                <MenuItem value="proyecto2">Proyecto 2</MenuItem>
                                <MenuItem value="proyecto3">Proyecto 3</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>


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
                <Divider sx={{ mb: 1 }} />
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
                                        sx={{height: "100%", overflow: 'auto' }}
                                    />
                                </Box>
                            ))}
                        </Paper>
                    ))}
                </Box>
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
        </>
    );
};

export default OperationalPlanningTable;
