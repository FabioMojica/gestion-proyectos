import axios from 'axios';
import { triggerLogout } from '../utils/authHelper';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api',
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    if (status === 401 && (message === 'Token inválido' || message === 'Sesión expirada por cambios en el perfil. Por favor vuelve a iniciar sesión.' || message === 'Usuario no encontrado')) {
      triggerLogout(message);
    }
    if (status === 403 && message === 'Token requerido') {
      triggerLogout(message);
    }

    return Promise.reject(error);
  }
);



export default axiosInstance;
