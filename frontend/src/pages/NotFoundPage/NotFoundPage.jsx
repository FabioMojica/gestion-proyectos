import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthProvider';
import styles from './NotFoundPage.module.css';

const NotFoundPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Box className={styles.container}>
      <Typography variant="h2" color="error" gutterBottom className={styles.title}>
        404
      </Typography>
      <Typography variant="h5" gutterBottom className={styles.subtitle}>
        Página no encontrada
      </Typography>
      <Typography variant="body1" gutterBottom className={styles.description}>
        La ruta que estás intentando acceder no existe o fue movida.
      </Typography>

      <Button
        variant="contained"
        component={Link}
        to={isAuthenticated ? "/dashboard" : "/"}
        className={styles.button}
      >
        {isAuthenticated ? "Volver al dashboard" : "Volver al login"}
      </Button>
    </Box>
  );
};

export default NotFoundPage;
