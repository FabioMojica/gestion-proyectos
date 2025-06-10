import React, { useState } from 'react';
import { Box, Typography, IconButton, List, ListItem, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

import ViewEditTarget from './ViewEditTarget';
 
const TargetItem = ({ target, onClick, onEdit, onDelete }) => {

    console.log("----11111>", target);
    const [showViewTarget, setShowViewTarget] = useState(false);

    const handleViewTarget = () => {
        setShowViewTarget(true);
    };

    const handleCloseViewTarget = () => {
        setShowViewTarget(false);
    };

    const handleSaveChanges = (editedTarget) => {
        onEdit(editedTarget);
        setShowViewTarget(false);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 1,
                '&:hover': { backgroundColor: '#f5f5f5' },
                borderRadius: 1,
                marginBottom: 1,
                cursor: 'pointer',
                border: '1px solid #e0e0e0',
                boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
                maxHeight: '300px',
            }}
            onClick={onClick}
        >
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', marginBottom: 1 }}>
                <Typography sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Titulo de objetivo:
                </Typography>
                <Box
                    sx={{
                        padding: '4px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        display: '-webkit-box',
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        WebkitLineClamp: 2,
                        height: 'auto',
                    }}
                >
                    {target.objectiveTitle}
                </Box>
            </Box>

            {/* Indicadores */}
            <Box sx={{ fontWeight: 600, textOverflow: 'ellipsis' }}>
                Indicadores:
            </Box>

            <Box
                sx={{
                    maxHeight: '200px',
                    overflowY: 'auto',
                }}
            >
                {target.indicators?.length > 0 ? (
                    <List dense>
                        {target.indicators.map((indicator, index) => (
                            <ListItem key={index} sx={{ padding: 0, display: 'flex', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                                    <Box sx={{ width: '5%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginRight: 1 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, marginBottom: 0.8 }}>
                                            {index + 1}.
                                        </Typography>
                                    </Box>
                                    <Box sx={{ width: '30%', marginRight: 2 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Cantidad:
                                        </Typography>
                                        <Box
                                            sx={{
                                                padding: '4px',
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: 1,
                                                whiteSpace: 'normal',
                                                wordBreak: 'break-word',
                                                display: '-webkit-box',
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                WebkitLineClamp: 1,
                                                height: 'auto',
                                            }}
                                        >
                                            {indicator.amount}
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: '60%' }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Concepto:
                                        </Typography>
                                        <Box
                                            sx={{
                                                padding: '4px',
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: 1,
                                                whiteSpace: 'normal',
                                                wordBreak: 'break-all',
                                                display: '-webkit-box',
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                                WebkitLineClamp: 1,
                                                height: 'auto',
                                            }}
                                        >
                                            {indicator.concept}
                                        </Box>
                                    </Box>
                                </Box>
                            </ListItem>
                        ))}

                    </List>
                ) : (
                    <Typography variant="body2" sx={{ padding: '4px', color: 'gray' }}>
                        No se han creado indicadores.
                    </Typography>
                )}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 1 }}>
                <Tooltip title="Ver o editar objetivo">
                    <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); handleViewTarget(); }}
                    >
                        <VisibilityIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar objetivo">
                    <IconButton
                        size="small"
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>

            <ViewEditTarget
                open={showViewTarget}
                onClose={handleCloseViewTarget}
                target={target}
                onSave={handleSaveChanges}
            />
        </Box>
    );
};

export default TargetItem;
