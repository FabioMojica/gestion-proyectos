import React from 'react';
import {
    Box,
    Typography,
    IconButton,
    Tooltip, 
    Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ProgramItem from './ProgramItem';

const ProgramsColumn = ({
    objectives,
    selectedProgramId,
    selectedObjectiveId,
    onSelectProgram,
    onEditProgram,
    onDeleteProgram,
    onViewProgram,
    onCreateProgram,
    selectedObjective
}) => {
    return (
        <Box
            sx={{
                width: 300,
                minWidth: 300,
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#f9f9f9',
                padding: 2,
                borderRadius: 2,
                boxShadow: 3,
            }}
        >
            {/* Header con botón + */}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">Programas</Typography>
                    <Tooltip title="Agregar objetivo">
                        <span>
                            <IconButton
                                onClick={onCreateProgram}
                                disabled={!selectedObjectiveId}
                                size="small"
                                color="primary"
                            >
                                <AddIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
                <Divider />
                <Typography variant="caption" color="text.secondary" sx={{
                    display: '-webkit-box',
                    overflow: 'hidden',
                    WebkitBoxOrient: 'vertical',
                    lineHeight: 1.5,
                    height: '35px',
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    WebkitLineClamp: 2,
                }}>
                    {selectedObjective
                        ? `Objetivo: ${selectedObjective.objectiveTitle}`
                        : 'Seleccione un objetivo'}
                </Typography>
                <Divider sx={{ marginBottom: 1 }} />
            </Box>

            {/* Mensaje si no hay objetivos */}
            {objectives.length === 0 && (
                <Typography variant="body2" color="textSecondary" sx={{textAlign:'center', mt: 5}}>
                    No hay objetivos para mostrar programas
                </Typography>
            )}

            {/* Lista de objetivos con sus programas */}
            {objectives.map((objective) => (
                <Box
                    key={objective.id}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        padding: 1,
                        '&:hover': { backgroundColor: '#f5f5f5' },
                        borderRadius: 1,
                        marginBottom: 3,
                        border: '1px solid #e0e0e0',
                        boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
                        backgroundColor: objective.id === selectedObjectiveId ? '#e3f2fd' : 'white',
                    }}
                >
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                        🎯: {objective.objectiveTitle || 'Sin título'}
                    </Typography>

                    {objective.programs && objective.programs.length > 0 ? (
                        objective.programs.map((program, index) => (
                            <ProgramItem
                                key={program.id}
                                program={program}
                                index={index + 1}
                                onClick={() => onSelectProgram(program.id)}
                                onDelete={() => onDeleteProgram(program.id)}
                                onEdit={onEditProgram}
                                onView={() => onViewProgram(program.id)}
                                isSelected={selectedProgramId === program.id}
                            />
                        ))
                    ) : (
                        <Typography variant="body2" color="gray" sx={{ ml: 2 }}>
                            No hay programas en este objetivo.
                        </Typography>
                    )}
                </Box>
            ))}
        </Box>
    );
};

export default ProgramsColumn;
