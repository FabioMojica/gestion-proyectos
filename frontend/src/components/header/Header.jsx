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
} from "@mui/material";
import { FaBars } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useAuth } from "../../contexts/AuthProvider";
import NavBar from "../navbar/NavBar";
import { useLocation, useNavigate } from "react-router-dom";
import RenderAvatar from "../RenderAvatar";
import { stateColors } from "../../utils/stateColors";
import HeaderSkeleton from "./HeaderSkeleton";

const Header = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { logoutUser, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) {
    return null;
  }

  const isLoginPage = location.pathname === "/";
  const isCatchAll = location.pathname !== "/" &&
                     ![
                        "/dashboard",
                        "/planificacion/estrategica",
                        "/planificacion/operativa",
                        "/proyectos",
                        "/usuarios",
                     ].some(route => location.pathname.startsWith(route));


  if (loading) {
    if (isLoginPage || isCatchAll) return null;
    return <HeaderSkeleton />;
  }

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
        <IconButton edge="start" color="inherit" onClick={toggleNav} data-cy="toggle-navbar">
          {isNavOpen ? <IoClose /> : <FaBars />}
        </IconButton>

        <Typography
          variant="h6"
          sx={{ flexGrow: 1, fontWeight: "bold", cursor: 'pointer' }}
          onClick={() => navigate('/dashboard')}
        >
          Lab Tecno Social
        </Typography>

        <Box display="flex" alignItems="center">
          <Tooltip title={user?.email || ""} arrow>
            <IconButton
              color="inherit"
              data-cy="user-menu-button"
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
                firstName={user.firstName}
                lastName={user.lastName}
                size={32}
                alt={(user && `${user.firstName} ${user.lastName}`) || "avatar"}
                type="user"
              />
  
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
                  pointerEvents: 'none',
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
                {capitalizeFirstLetter(user?.firstName?.split(" ")[0]) || "Usuario"}
              </Typography>

            </IconButton>

          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeUserMenu}>


            <MenuItem
              onClick={() => {
                closeUserMenu();
                setTimeout(() => {
                  navigate(`/usuario/${encodeURIComponent(user?.email)}`);
                }, 100);
              }}
            >
              Mi perfil
            </MenuItem>


            <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
      <Drawer anchor="left" open={isNavOpen} onClose={toggleNav} data-cy="main-drawer">
        <NavBar closeNav={toggleNav} />
      </Drawer>
    </AppBar>
  );
};

export default Header;
