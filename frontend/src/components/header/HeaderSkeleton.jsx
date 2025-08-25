import React from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Skeleton,
  Typography
} from "@mui/material";
import { FaBars } from "react-icons/fa";

const HeaderSkeleton = () => {
  return (
    <AppBar
      position="fixed"
      sx={{ backgroundColor: "#1976d2", zIndex: (theme) => theme.zIndex.drawer + 1 }}
    >
      <Toolbar>

        <IconButton edge="start" color="inherit">
          <FaBars />
        </IconButton>

        <Typography variant="h6" sx={{ flexGrow: 1, ml: 2 }}>
          <Skeleton variant="text" width={140} height={30} animation="wave" />
        </Typography>

        <Box display="flex" alignItems="center" gap={1}>
          <Skeleton variant="circular" width={32} height={32} animation="wave" />
          <Skeleton variant="text" width={80} height={24} animation="wave" />
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default HeaderSkeleton;
