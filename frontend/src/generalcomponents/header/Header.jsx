import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  Typography,
  Box,
  Menu,
  MenuItem,
  Tooltip,
  Avatar,
} from "@mui/material";
import { FaBars } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useAuth } from "../../contexts/AuthProvider";
import NavBar from "../navbar/NavBar";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { logoutUser, user } = useAuth();

  console.log(user);
  
  const navigate = useNavigate();

  const toggleNav = () => setIsNavOpen(!isNavOpen);
  const openUserMenu = (event) => setAnchorEl(event.currentTarget);
  const closeUserMenu = () => setAnchorEl(null);

  const baseUrl = import.meta.env.VITE_API_URL;

  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleLogout = () => {
    logoutUser();
    closeUserMenu();
    navigate("/");
  };


  const renderUserAvatar = () => {
    if (user?.image_url) {
      // si image_url empieza con 'http' o 'https' no concatenamos baseUrl
      const isAbsoluteUrl = user.image_url.startsWith('http');
      const fullImageUrl = isAbsoluteUrl ? user.image_url : baseUrl + user.image_url;
      return (
        <Avatar
          src={fullImageUrl}
          alt="avatar"
          sx={{ width: 32, height: 32 }}
        />
      );
    }
    return (
      <Avatar sx={{ width: 32, height: 32, bgcolor: "#455a64", fontSize: 14 }}>
        {user?.nombre?.[0]?.toUpperCase() || "U"}
      </Avatar>
    );
  };


  return (
    <AppBar
      position="fixed"
      sx={{ backgroundColor: "#1976d2", zIndex: (theme) => theme.zIndex.drawer + 1 }}
    >
      <Toolbar>
        <IconButton edge="start" color="inherit" onClick={toggleNav}>
          {isNavOpen ? <IoClose /> : <FaBars />}
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold" }}>
          Lab Tecno Social
        </Typography>
        <Box display="flex" alignItems="center">
          <Tooltip title={user?.email || ""} arrow>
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
                  backgroundColor: "transparent",
                },
              }}
            >
              {renderUserAvatar()}
              <Typography variant="body1">{capitalizeFirstLetter(user?.nombre) || "Usuario"}</Typography>
            </IconButton> 
          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeUserMenu}>
            <MenuItem onClick={() => navigate(`/coordinadores/${encodeURIComponent(user?.email)}`)}>Mi perfil</MenuItem>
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
