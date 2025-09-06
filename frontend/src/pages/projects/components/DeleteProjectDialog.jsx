import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, List, ListItem, ListItemText, Link as MuiLink, Box
} from '@mui/material';
import { useState, useEffect, useRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useToast } from '../../../contexts/ToastContext';

const DeleteProjectDialog = ({ open, onClose, project, onDeleted }) => {
  const [inputName, setInputName] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const addToast = useToast();

  useEffect(() => {
    if (open) {
      setInputName('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const isConfirmed = inputName === project?.name;


  const handleDelete = async () => {
    try {
      setLoading(true);
      await onDeleted();
      onClose();
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const handleContextMenu = (e) => e.preventDefault();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ color: 'error.main', fontWeight: 'bold' }}>
        ⚠️ Eliminar Proyecto
      </DialogTitle>

      <DialogContent
        sx={{
          maxHeight: '70vh',
          overflowY: 'auto',
        }}
      >
        <Typography gutterBottom>
          Esta acción eliminará el proyecto{' '}
          <Box
            component="span"
            sx={{ 
              color: 'error.main',
              userSelect: 'none',
              fontWeight: 'bold',
              cursor: 'default'
            }}
            onContextMenu={handleContextMenu}
          >
            {project?.name}
          </Box>{' '}
          de forma <strong>IRREVERSIBLE</strong>.
        </Typography>

        <Typography gutterBottom>
          Por favor ten en cuenta lo siguiente antes de continuar:
        </Typography>

        <List sx={{ mb: 2, pl: 2 }}>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            {project?.program?.objective?.strategicPlan?.year ? (
              <ListItemText
                primary={
                  <>
                    * El proyecto se encuentra asignado al programa "{project?.program?.description}" de la {' '}
                    <MuiLink component={RouterLink} to={`/planificacion/estrategica/${project?.program?.objective?.strategicPlan?.year}`} underline="hover">
                      planificación estratégica del año {project?.program?.objective?.strategicPlan?.year}
                    </MuiLink>.
                  </>
                }
              />
            ) : (
              <ListItemText
                primary={
                  <>
                    * Este proyecto no está asignado en ningún programa de algún plan estratégico actualmente.
                  </>
                }
              />
            )}
          </ListItem>

          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText
              primary={
                <>
                  * Se eliminará también todo su{' '}
                  <MuiLink component={RouterLink} to={`/planificacion/operativa/${project?.id}`} underline="hover">
                    plan operativo
                  </MuiLink>{' '}
                  asociado.
                </>
              }
            />
          </ListItem>

          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText primary="* Se desasignarán del proyecto todos los responsables asignados al mismo." />
          </ListItem>

          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText primary="Esta operación es irreversible y no se podrá deshacer." sx={{color: 'red'}}/>
          </ListItem>
        </List>

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Por favor, escribe el nombre exacto del proyecto para confirmar:
        </Typography>

        <TextField
          inputRef={inputRef}
          fullWidth
          value={inputName}
          onChange={(e) => setInputName(e.target.value)}
          variant="outlined"
          placeholder="Nombre del proyecto"
          autoComplete="off"
          inputProps={{ maxLength: 100 }}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={!isConfirmed || loading}
          onClick={handleDelete}
        >
          Eliminar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteProjectDialog;
