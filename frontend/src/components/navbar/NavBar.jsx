import { List, ListItemButton, ListItemText, Box, Divider, Typography, IconButton } from "@mui/material";
import { Link } from "react-router-dom";
import { IoClose } from "react-icons/io5";
import { useAuth } from "../../contexts/AuthProvider";

const NavBar = ({ closeNav }) => {
  const { user } = useAuth();

  const role = user?.role;

  const baseItems = [
    {
      label: "Planificación Estratégica",
      to: "/planificacion/estrategica",
    },
    {
      label: "Proyectos",
      to: "/proyectos",
    },
    {
      label: "Planificación Operativa",
      to: "/planificacion/operativa",
    },
  ];

  const adminOnlyItems = [
    {
      label: "Usuarios",
      to: "/usuarios",
    },
    {
      label: "Dashboard de APIs",
      to: "/apis/dashboard",
    },
  ];

  const isAdmin = role === "admin";
  const isCoordinator = role === "coordinator";

  const visibleItems = isAdmin
    ? [...baseItems, ...adminOnlyItems]
    : isCoordinator
    ? baseItems
    : [];

  return (
    <Box sx={{ width: 250, p: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Menú
        </Typography>
        <IconButton onClick={closeNav} size="small">
          <IoClose size={20} />
        </IconButton>
      </Box>
      <Divider />
      {visibleItems.length > 0 ? (
        <List>
          {visibleItems.map((item, index) => (
            <ListItemButton key={index} onClick={closeNav} component={Link} to={item.to}>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      ) : (
        <></>
      )}
    </Box>
  );
};

export default NavBar;
