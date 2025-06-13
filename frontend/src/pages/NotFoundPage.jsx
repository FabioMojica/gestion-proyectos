import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <Box
      sx={{
        height: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 4,
      }}
    >
      <Typography variant="h2" color="error" gutterBottom>
        404
      </Typography>
      <Typography variant="h5" gutterBottom>
        Página no encontrada
      </Typography>
      <Typography variant="body1" gutterBottom>
        La ruta que estás intentando acceder no existe o fue movida.
      </Typography>
      <Button variant="contained" component={Link} to="/dashboard" sx={{ mt: 2 }}>
        Volver al dashboard
      </Button>
    </Box>
  );
};

export default NotFoundPage;
