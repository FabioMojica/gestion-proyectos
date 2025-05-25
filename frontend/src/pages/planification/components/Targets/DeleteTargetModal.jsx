import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';

const DeleteTargetModal = ({ open, onClose, target, onDelete }) => {
    const [showModal, setShowModal] = useState(open);

    useEffect(() => {
        setShowModal(open);  // Controlar la visibilidad del modal cuando 'open' cambie
    }, [open]);

    const handleClose = () => {
        setShowModal(false);
        onClose();
    };

    const handleDelete = () => {
        onDelete(target.id);  // Asumiendo que 'target.id' es el identificador único
        setShowModal(false);
    };

    return (
        <Dialog open={showModal} onClose={handleClose}>
            <DialogTitle sx={{ backgroundColor: '#f5f5f5', fontWeight: 600 }}>Eliminar Objetivo</DialogTitle>
            <Typography
                sx={{
                    backgroundColor: '#fdecea',
                    color: '#d32f2f',
                    fontSize: '12px',
                    padding: '4px',
                    borderRadius: '4px',
                    marginTop: 1,
                    marginX: 1,
                }}
            >
                ⚠️ Ten en cuenta que el objetivo eliminará también sus indicadores y programas.
            </Typography>
            <DialogContent sx={{ padding: 2 }}>

                <Typography variant="body2" sx={{ marginBottom: 1 }}>
                    <strong>Título del objetivo:</strong> {target?.objetivoTexto || 'Sin texto'}
                </Typography>

                {/* Indicadores */}
                <Box sx={{ marginBottom: 2, boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', padding: 2, borderRadius: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, marginBottom: 1 }}>
                        Indicadores:
                    </Typography>
                    { target?.indicadores && target.indicadores.length > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 1, gap: 1}}>
                        <Typography variant="body2" sx={{ fontWeight: 600, width: '30%', marginLeft: 2.2 }}>
                            Cantidad
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, width: '60%' }}>
                            Concepto
                        </Typography>
                    </Box>
                    )
                    }
                    {target?.indicadores && target.indicadores.length > 0 ? (
                        <Box sx={{ maxHeight: '70px', overflowY: 'auto' }}>
                            {target.indicadores.map((indicator, index) => (
                                <Box key={index} sx={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 1, gap: 1}}>
                                    <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 600}}>
                                        {index + 1}.
                                    </Box>
                                    <Box sx={{ width: '30%' }}>
                                        <Box
                                            sx={{
                                                padding: '4px',
                                                backgroundColor: '#f9f9f9',
                                                borderRadius: 1,
                                                whiteSpace: 'normal',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                height: "auto",
                                                whiteSpace: 'nowrap', 
                                                wordBreak: 'break-all',
                                            }}
                                        >
                                            {indicator.cantidad}
                                        </Box>
                                    </Box>
                                    <Box sx={{ width: '60%' }}>
                                        <Box
                                            sx={{
                                                padding: '4px',
                                                backgroundColor: '#f9f9f9',
                                                borderRadius: 1,
                                                whiteSpace: 'normal',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                height: "auto",
                                                whiteSpace: 'nowrap', 
                                                wordBreak: 'break-all',
                                            }}
                                        >
                                            {indicator.concepto}
                                        </Box>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" sx={{ color: 'gray' }}>No tiene indicadores registrados</Typography>
                    )}
                </Box>

                {/* Programas */}
                <Box sx={{ marginBottom: 2, boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)', padding: 2, borderRadius: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, marginBottom: 1 }}>
                        Programas:
                    </Typography>
                    { target?.programas && target.programas.length > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 1, gap: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, width: '10%' }}>
                            ID
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, width: '85%' }}>
                            Programa
                        </Typography>
                        </Box>
                    )}
                    {target?.programas && target.programas.length > 0 ? (
                        <Box sx={{ maxHeight: '70px', overflowY: 'auto' }}>
                            {target.programas.map((program, index) => (
                                <Box key={index} sx={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 1, gap: 1}}>
                                    <Box sx={{display: 'flex', justifyContent: 'flex-start', alignItems: 'center', fontWeight: 600, width: "10%"}}>
                                            {program.id}.
                                    </Box>
                                    <Box sx={{ width: '85%' }}>
                                        <Box
                                            sx={{
                                                padding: '4px',
                                                backgroundColor: '#f9f9f9',
                                                borderRadius: 1,
                                                whiteSpace: 'normal',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                height: "auto",
                                                whiteSpace: 'nowrap', 
                                                wordBreak: 'break-all',
                                            }}
                                        >
                                            {program.programaTexto}
                                        </Box>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" sx={{ color: 'gray' }}>No tiene programas registrados</Typography>
                    )}
                </Box>
            </DialogContent>
            <DialogActions sx={{ padding: 2 }}>
                <Button onClick={handleClose} sx={{ color: '#1976d2' }}>Cancelar</Button>
                <Button onClick={handleDelete} color="error" variant="contained">Eliminar</Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteTargetModal;
