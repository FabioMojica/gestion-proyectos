import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, List, ListItem, ListItemText,
  IconButton, InputAdornment
} from '@mui/material';
import { useState, useEffect, useRef } from 'react';
import { useToast } from '../../../contexts/ToastContext';
import { useAuth } from '../../../contexts/AuthProvider';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { deleteUserByEmail } from '../../../api/users';
import { useNavigate } from 'react-router-dom'; 

const DeleteUserDialog = ({ open, onClose, user }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const addToast = useToast();
  const navigate = useNavigate();
  const { user: authUser, logoutUser } = useAuth(); 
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
      await deleteUserByEmail({
        email: email,          
        password: password,   
        requesterEmail: authUser.email, 
      });
      addToast({ type: 'success', message: 'Usuario eliminado correctamente.' });
      onClose();
      
      if (authUser.email === user.email) {
        logoutUser(); 
      } else {
        navigate(`/usuarios`);
      }

    } catch (error) {
      if (error?.response?.data?.message === 'Credenciales inválidas.') {
        addToast({ type: 'error', message: 'Error al eliminar usuario. Credenciales inválidas' });
      } else {
        addToast({ type: 'error', message: 'Ocurrió un error al eliminar el usuario. Inténtalo de nuevo más tarde.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth data-cy="delete-user-dialog">
      <DialogTitle sx={{ color: 'error.main', fontWeight: 'bold' }}>
        ⚠️ Eliminar Cuenta de Usuario
      </DialogTitle>

      <DialogContent>
        <Typography>
          Esta acción eliminará <strong style={{ color: 'red' }}>{user?.email}</strong>{' '}
          del sistema <strong>de forma permanente e irreversible</strong>.
        </Typography>

        <List sx={{ pl: 2 }}>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText
              primary="• Se eliminará completamente la cuenta del sistema y de la base de datos."
            />
          </ListItem>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText
              primary="• Se desvinculará al usuario de todos los proyectos a los que esté asociado."
            />
          </ListItem>
          <ListItem sx={{ display: 'list-item', py: 0 }}>
            <ListItemText
              primary="• Esta operación es irreversible. No se podrá recuperar la cuenta ni sus datos."
              sx={{ color: 'red' }}
            />
          </ListItem>
        </List>

        <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>
          Si solo desea conservar al usuario pero restringir su acceso, puede cambiar su estado a <strong>"eliminado"</strong> en lugar de borrarlo. Esto mantendrá su información en el sistema pero no tendrá acceso.
        </Typography>

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Ingresa las credenciales del usuario para confirmar:
        </Typography>

        <TextField
          data-cy="email"
          inputRef={emailRef}
          label="Email"
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Correo del usuario"
          autoComplete="off"
          sx={{ mb: 2 }}
          inputProps={{ maxLength: 80}}
        />

        <TextField
          data-cy="password"
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          autoComplete="off"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  aria-label="toggle password visibility"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          inputProps={{maxLength: 80,}}
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
        data-cy="confirm-delete-user"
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
