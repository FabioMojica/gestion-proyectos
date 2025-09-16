import { IconButton, Modal, Box, Typography } from "@mui/material";
import { FullscreenExit } from "@mui/icons-material";

const ViewModal = ({ open, onClose, children, title }) => {
  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90%",
          height: "90%",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 2,
          overflow: "auto",
        }}
      >
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", top: 8, right: 8, cursor: 'pointer' }}
        >
          <FullscreenExit />
        </IconButton>
        <Typography>{title}</Typography>
        {children}
      </Box>
    </Modal>
  );
};

export default ViewModal;
