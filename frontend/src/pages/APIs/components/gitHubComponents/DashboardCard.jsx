import React, { useState } from "react";
import { Card, CardContent, Typography, Dialog, DialogContent, IconButton, Box, DialogTitle } from "@mui/material";
import FullscreenIcon from "@mui/icons-material/Fullscreen";

const DashboardCard = ({ title, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card sx={{ height: "100%" }}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
            <Typography variant="h6">{title}</Typography>
            <IconButton size="small" onClick={() => setOpen(true)}>
              <FullscreenIcon fontSize="small" />
            </IconButton>
          </Box>
          {children}
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle variant="h5">{title}</DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          {children}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DashboardCard;
