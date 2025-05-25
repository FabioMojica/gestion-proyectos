import React, { useState } from 'react';
import { Box, IconButton } from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import EditMisionItemModal from './EditMisionItemModal.jsx';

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
                    <IconButton size="small" onClick={handleOpenEditModal}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={onDelete}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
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
