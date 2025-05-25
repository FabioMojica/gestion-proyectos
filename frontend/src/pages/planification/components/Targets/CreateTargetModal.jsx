import React, { useState } from 'react';
import { Modal, Box, TextField, Button, Typography, IconButton, Grid } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';

const CreateTargetModal = ({ open, onClose, onSave }) => {
    const [targetText, setTargetText] = useState('');
    const [indicators, setIndicators] = useState([]);

    const handleTargetTextChange = (event) => {
        setTargetText(event.target.value);
    };

    // Maneja el cambio en los indicadores
    const handleIndicatorChange = (id, field, value) => {
        setIndicators((prevIndicators) =>
            prevIndicators.map((indicator) =>
                indicator.id === id ? { ...indicator, [field]: value } : indicator
            )
        );
    };

    // Agregar un nuevo indicador
    const handleAddIndicator = () => {
        setIndicators((prevIndicators) => [
            ...prevIndicators,
            { id: prevIndicators.length + 1, cantidad: '', concepto: '' },
        ]);
    };

    // Eliminar un indicador
    const handleDeleteIndicator = (id) => {
        setIndicators((prevIndicators) => prevIndicators.filter((indicator) => indicator.id !== id));
    };

    // Maneja el guardado del modal
    const handleSave = () => {
        if (targetText.trim()) {
            onSave({ targetText, indicators });
            setTargetText('');
            setIndicators([]); // Limpiar indicadores después de guardar
        }
    };

    // Maneja el cierre del modal
    const handleClose = () => {
        setTargetText('');
        setIndicators([]); // Limpiar indicadores al cerrar
        onClose();
    };

    return (
        <Modal 
            open={open} 
            onClose={(event, reason) => {
                if (reason !== 'backdropClick') {
                    handleClose();
                }
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: 'white',
                    padding: 3,
                    borderRadius: 2,
                    width: 400,
                    boxShadow: 3,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Typography variant="h6" sx={{ marginBottom: 2 }}>
                    Crear Objetivo
                </Typography>

                {/* Campo de título de objetivo */}
                <TextField
                    label="Título del Objetivo"
                    variant="outlined"
                    fullWidth
                    value={targetText}
                    onChange={handleTargetTextChange}
                    sx={{ marginBottom: 2 }}
                    required
                />

                {/* Título de Indicadores */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                        width: "100%",
                        padding: 1,
                    }}
                >
                    <Typography
                        variant="h6"
                        sx={{
                            marginBottom: 1,
                            marginRight: 1
                        }}
                    >
                        Indicadores
                    </Typography>
                    <IconButton
                        onClick={handleAddIndicator}
                        color="primary"
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            background: "transparent",
                        }}
                    >
                        <AddIcon />
                    </IconButton>
                </Box>

                {/* Si no hay indicadores, mostrar texto */}
                <Box
                    sx={{
                        maxHeight: '250px',
                        overflowY: 'auto',
                        marginBottom: 2,
                    }}
                >
                    {indicators.length === 0 ? (
                        <Typography variant="body2" sx={{ textAlign: 'center', color: 'gray' }}>
                            No se han creado indicadores
                        </Typography>
                    ) : (
                        indicators.map((indicator, index) => (
                            <Box key={indicator.id} sx={{ display: 'flex', alignItems: 'center', marginBottom: 1, marginTop: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, marginRight: 1}}>
                                    {index + 1}.
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={5}>
                                        <TextField
                                            label="Cantidad"
                                            variant="outlined"
                                            fullWidth
                                            value={indicator.cantidad}
                                            onChange={(e) => handleIndicatorChange(indicator.id, 'cantidad', e.target.value)}
                                            type="number"
                                        />
                                    </Grid>
                                    <Grid item xs={5}>
                                        <TextField
                                            label="Concepto"
                                            variant="outlined"
                                            fullWidth
                                            value={indicator.concepto}
                                            onChange={(e) => handleIndicatorChange(indicator.id, 'concepto', e.target.value)}
                                        />
                                    </Grid>
                                    <Grid item xs={2}>
                                        <IconButton onClick={() => handleDeleteIndicator(indicator.id)} color="error">
                                            <DeleteIcon />
                                        </IconButton>
                                    </Grid>
                                </Grid>
                            </Box>
                        ))
                    )}
                </Box>

                {/* Botones de acción */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button onClick={handleClose} color="secondary" sx={{ marginRight: 2 }}>
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        color="primary"
                        disabled={
                            !targetText.trim() ||
                            indicators.some(ind => !ind.cantidad.trim() || !ind.concepto.trim())
                        }
                    >
                        Guardar
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default CreateTargetModal;
