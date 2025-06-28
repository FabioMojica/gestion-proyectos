import React, { useState } from 'react';
import { Box, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditMisionItemModal from './EditMisionItemModal.jsx';
import VisibilityIcon from '@mui/icons-material/Visibility';

const MisionItem = ({ text, onEdit, onDelete, isSelected, onSelect }) => {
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
                onClick={onSelect}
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
                    boxShadow: isSelected
                        ? '0 6px 15px rgba(25, 118, 210, 0.5)'
                        : '0px 2px 5px rgba(0, 0, 0, 0.1)',
                    transition: 'box-shadow 0.3s ease',
                    maxHeight: '300px',
                }}

            >
                <Box
                    sx={{
                        padding: 1,
                        marginBottom: 2,
                        maxWidth: "100%",
                        maxHeight: 300,
                        overflowY: "auto",
                        whiteSpace: "pre-wrap",
                        wordWrap: "break-word",
                        wordBreak: 'break-word',
                        backgroundColor: '#f5f5f5',
                        borderRadius: 1,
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
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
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
