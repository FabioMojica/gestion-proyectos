import React, { useState } from 'react';
import { Box, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditMisionItemModal from './EditMisionItemModal.jsx';
import VisibilityIcon from '@mui/icons-material/Visibility';

const MisionItem = ({ text, onEdit, onDelete }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleOpenEditModal = () => {
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
    };

    const handleSaveEdit = (newText) => {
        onEdit(newText);
        setIsEditModalOpen(false);
    };

    return (
        <>
            <Box
                sx={{
                    padding: 2,
                    borderRadius: 2,
                    boxShadow: 2,
                    width: "100%",
                    height: "auto",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    backgroundColor: "#f5f5f5",
                    cursor: 'pointer',
                }}
            >
                {/* Mostrar el texto directamente sin Typography */}
                <Box 
                    sx={{ 
                        marginBottom: 2, 
                        maxWidth: "100%",
                        maxHeight: 200, 
                        overflowY: "auto", 
                        whiteSpace: "pre-wrap", 
                        wordWrap: "break-word" 
                    }}
                >
                    {text}
                </Box>

                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <Tooltip title="Ver o editar misión">
                        <IconButton
                            size="small"
                            onClick={(e) => { handleOpenEditModal(); }}
                        >
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar solo la misión">
                        <IconButton
                            size="small"
                            onClick={(e) => { onDelete(); }}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    
                </Box>
            </Box>

            <EditMisionItemModal
                open={isEditModalOpen}
                onClose={handleCloseEditModal}
                initialText={text}
                onSave={handleSaveEdit}
            />
        </>
    );
};

export default MisionItem;
