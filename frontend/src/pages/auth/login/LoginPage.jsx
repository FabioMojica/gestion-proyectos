import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthProvider';
import { loginUserApi } from '../../../api/auth';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { TextField, Button, Card, CardContent, Typography, IconButton, InputAdornment } from '@mui/material';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();
  const { loginUser, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const userData = { email, password };
    
    try {
      const data = await loginUserApi(userData);

      if (data?.token) {
        const { token, user } = data;
        const { firstName, lastName, ...restUserData } = user;

        loginUser(token, { firstName, lastName, ...restUserData });

        setErrorMessage('');
        navigate('/dashboard');
      } else {
        setErrorMessage('Ocurrió un error al iniciar sesión. Intenta de nuevo.');
      }
    } catch (error) {
      console.log(error)
      if(error.message === 'Credenciales incorrectas'){
        setErrorMessage("Credenciales incorrectas");
        return;
      } else {
        setErrorMessage('Hubo un error en el servidor. Intenta de nuevo más tarde.');
      }
    }
  };

  return (
    <Card sx={{ maxWidth: 400, mx: 'auto', mt: 8, p: 4, textAlign: 'center', borderRadius: 3, boxShadow: 5, bgcolor: 'background.paper' }}>
      <CardContent>
        <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
          Iniciar sesión
        </Typography>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Correo"
            variant="outlined"
            margin="normal"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrorMessage('');
            }}
            required
          />
          <TextField
            fullWidth
            label="Contraseña"
            variant="outlined"
            margin="normal"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrorMessage('');
            }}
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={togglePasswordVisibility} edge="end">
                    {showPassword ? <AiFillEyeInvisible /> : <AiFillEye />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 3, py: 1.5, fontSize: '1rem', borderRadius: 2 }}>
            Ingresar
          </Button>
        </form>
        {errorMessage && (
          <Typography color="error" sx={{ mt: 2, fontSize: '0.9rem', fontWeight: 'bold' }}>
            {errorMessage}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default LoginPage;
