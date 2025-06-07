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
import RenderAvatar from "../RenderAvatar";
import { stateColors } from "../../utils/stateColors";

const Header = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { logoutUser, user } = useAuth();

  console.log(user);

  const navigate = useNavigate();

  const toggleNav = () => setIsNavOpen(!isNavOpen);
  const openUserMenu = (event) => setAnchorEl(event.currentTarget);
  const closeUserMenu = () => setAnchorEl(null);


  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleLogout = () => {
    logoutUser();
    closeUserMenu();
    navigate("/");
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
                position: 'relative'
              }}
            >
              <RenderAvatar
                image={user?.image_url}
                fallbackText={user?.name || "Usuario"}
                size={32}
                alt={user?.name || "avatar"}
              />
              {/* Punto de estado */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 8, 
                  left: 8,
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: stateColors[user?.state] || '#bdbdbd',
                  border: '1px solid white',
                  pointerEvents: 'none', // para que no interfiera con clicks
                }}
              />

              <Typography
                variant="body1"
                noWrap
                sx={{
                  maxWidth: 150,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {capitalizeFirstLetter(user?.name?.split(" ")[0]) || "Usuario"}
              </Typography>

            </IconButton>

          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeUserMenu}>
            <MenuItem onClick={() => navigate(`/usuario/${encodeURIComponent(user?.email)}`)}>Mi perfil</MenuItem>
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
