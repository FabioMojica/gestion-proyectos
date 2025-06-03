// NavBar.js
import { List, ListItemButton, ListItemText, Box, Divider, Typography, IconButton} from "@mui/material";
import { Link } from "react-router-dom";
import { IoClose } from "react-icons/io5";

const NavBar = ({ closeNav }) => {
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
      <List>
        <ListItemButton onClick={closeNav} component={Link} to="/planificacion/estrategica">
          <ListItemText primary="Planificación Estratégica" />
        </ListItemButton>
        <ListItemButton onClick={closeNav} component={Link} to="/planificacion/operativa">
          <ListItemText primary="Planificación Operativa" />
        </ListItemButton>
        <ListItemButton onClick={closeNav} component={Link} to="/proyectos">
          <ListItemText primary="Proyectos" />
        </ListItemButton>
        <ListItemButton onClick={closeNav} component={Link} to="/coordinadores">
          <ListItemText primary="Coordinadores de Proyectos" />
        </ListItemButton>
      </List>
    </Box>
  );
};

export default NavBar;