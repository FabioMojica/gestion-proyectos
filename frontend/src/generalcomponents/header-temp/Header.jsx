import React, { useState } from "react";
import { AppBar, Toolbar, IconButton, Drawer, Typography, Box, Menu, MenuItem, Divider } from "@mui/material";
import { FaBars } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { AiOutlineUser } from "react-icons/ai";
import { useAuth } from "../../contexts/AuthProvider";
import NavBar from "../navbar/NavBar";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { logoutUser, user } = useAuth();
  const navigate = useNavigate();

  const toggleNav = () => setIsNavOpen(!isNavOpen);
  const openUserMenu = (event) => setAnchorEl(event.currentTarget);
  const closeUserMenu = () => setAnchorEl(null);
  const handleLogout = () => {
    logoutUser();
    closeUserMenu();
    navigate("/");
  };

  return (
    <AppBar position="fixed" sx={{ backgroundColor: "#1976d2", zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <IconButton edge="start" color="inherit" onClick={toggleNav}>
          {isNavOpen ? <IoClose /> : <FaBars />}
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold" }}>
          Lab Tecno Social
        </Typography>
        <Box display="flex" alignItems="center">
          <IconButton
            color="inherit"
            onClick={openUserMenu}
            disableRipple
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              backgroundColor: "transparent",
              "&:hover": {
                backgroundColor: "transparent"
              }
            }}
          >
            <AiOutlineUser size={24} />
            <Typography variant="body1">
              {user?.nombre || "Usuario"}
            </Typography>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeUserMenu}>
            <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
      <Drawer anchor="left" open={isNavOpen} onClose={toggleNav}>
        <NavBar closeNav={toggleNav} />
      </Drawer>
    </AppBar>
  );
};

export default Header;

