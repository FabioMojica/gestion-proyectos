import React, { useState } from "react";
import {
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  CircularProgress,
  Tooltip,
  TextField,
  Divider,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RenderAvatar from "../../../components/RenderAvatar";

import styles from "./IntegrationSelector.module.css";

const IntegrationSelector = ({
  projects,
  dashboards,
  selectedProject,
  selectedIntegration,
  loading,
  anchorEl,
  open,
  onMenuClick,
  onCloseMenu,
  onSelectIntegration,
}) => {
  const [search, setSearch] = useState("");

  const filteredProjects = projects.filter((p) =>
  p.name.toLowerCase().includes(search.toLowerCase())
);

  return (
    <>
      {/* Botón flotante */}
      <Box onClick={onMenuClick} className={styles.floatingButton}>
        {selectedProject && selectedIntegration && (
          <>
            <Tooltip title={selectedProject.name}>
              <RenderAvatar
                image={selectedProject.image}
                fallbackText={selectedProject.name}
                type="project"
                size={32}
              />
            </Tooltip>
            <Tooltip title={dashboards[selectedIntegration.platform]?.label}>
              {dashboards[selectedIntegration.platform]?.icon &&
                React.cloneElement(
                  dashboards[selectedIntegration.platform].icon,
                  { sx: { fontSize: 32 } }
                )}
            </Tooltip>
          </>
        )}
        <ExpandMoreIcon
          fontSize="small"
          className={open ? styles.expandIconOpen : styles.expandIcon}
        />
      </Box>

      {/* Menú desplegable */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={onCloseMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: { mt: 1.5, width: 300, maxHeight: 400 }, // límite + scroll
        }}
        disableScrollLock
      >
        {loading ? (
          <MenuItem>
            <CircularProgress size={20} />
            <ListItemText primary="Cargando proyectos..." />
          </MenuItem>
        ) : (
          <>
            {/* 🔎 Buscador */}
            <Box sx={{ px: 2, pb: 1 }}>
              <TextField
                size="small"
                placeholder="Buscar proyecto o integración..."
                fullWidth
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Box>
            <Divider />

            {/* Lista filtrada */}
            {filteredProjects.length === 0 ? (
              <MenuItem disabled>
                <ListItemText primary="No se encontraron resultados" />
              </MenuItem>
            ) : (
              filteredProjects.map((project) => (
                <Box key={project.id} sx={{ px: 1 }}>
                  {/* Proyecto */}
                  <Typography
                    variant="subtitle2"
                    className={styles.menuProjectTitle}
                    sx={{ display: "flex", alignItems: "center", mt: 1 }}
                  >
                    <RenderAvatar
                      image={project.image}
                      fallbackText={project.name}
                      type="project"
                      size={20}
                    />
                    <span style={{ marginLeft: 8 }}>{project.name}</span>
                  </Typography>

                  {/* Integraciones */}
                  {project.integrations.length === 0 ? (
                    <MenuItem disabled>
                      <ListItemText primary="Sin integraciones" />
                    </MenuItem>
                  ) : (
                    project.integrations.map((integration) => {
                      const dash = dashboards[integration.platform];
                      return (
                        <MenuItem
                          key={integration.id}
                          onClick={() =>
                            onSelectIntegration(project, integration)
                          }
                          selected={
                            selectedProject?.id === project.id &&
                            selectedIntegration?.id === integration.id
                          }
                        >
                          <ListItemIcon>
                            {dash?.icon &&
                              React.cloneElement(dash.icon, {
                                sx: { fontSize: 24 },
                              })}
                          </ListItemIcon>
                          <ListItemText
                            primary={dash?.label || integration.platform}
                          />
                        </MenuItem>
                      );
                    })
                  )}
                </Box>
              ))
            )}
          </>
        )}
      </Menu>
    </>
  );
};

export default IntegrationSelector;
