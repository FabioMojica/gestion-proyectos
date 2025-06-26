import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, List, ListItem, ListItemText
} from '@mui/material';
import { useState, useEffect, useRef } from 'react';
import { useToast } from '../../contexts/ToastContext';

const DeleteUserDialog = ({ open, onClose, user, onDeleteUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const addToast = useToast();

  useEffect(() => {
    if (open) {
      setEmail('');
      setPassword('');
      setTimeout(() => emailRef.current?.focus(), 100);
    }
  }, [open]);

  const isConfirmed = email === user?.email && password.length >= 6;

  const handleDelete = async () => {
    try {
      setLoading(true);
      await onDeleteUser({ email, password });
      onClose();
      addToast({ type: 'success', message: 'Usuario eliminado correctamente.'});
    } catch (error) {
      addToast({ type: 'error', message: 'Ocurrió un error al eliminar el usuario. Inténtalo de nuevo más tarde.'});
      console.error('Error al eliminar el usuario:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ color: 'error.main', fontWeight: 'bold' }}>
        ⚠️ Eliminar Cuenta de Usuario
      </DialogTitle>

      <DialogContent>
        <Typography gutterBottom>
          Esta acción eliminará la cuenta del usuario{' '}
          <strong style={{ color: 'red' }}>{user?.email}</strong>{' '}
          de forma <strong>permanente e irreversible</strong>.
        </Typography>

        <List sx={{ pl: 2, mb: 2 }}>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText primary="* Todos los datos asociados a esta cuenta serán eliminados." />
          </ListItem>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText primary="* Esta operación no se puede deshacer." sx={{ color: 'red' }} />
          </ListItem>
        </List>

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Ingresa las credenciales del usuario para confirmar:
        </Typography>

        <TextField
          inputRef={emailRef}
          label="Email"
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Correo del usuario"
          autoComplete="off"
          sx={{ mb: 2 }}
        />

        <TextField
          label="Contraseña"
          type="password"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          autoComplete="off"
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
          Eliminar Usuario
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteUserDialog;
