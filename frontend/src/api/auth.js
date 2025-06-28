import axiosInstance from "./axios.config";

export const loginUserApi = async (userData) => {
  try {
    const response = await axiosInstance.post('/auth/login', userData);

    if (response.status === 200) {
      return response.data; 
    } else {
      return null; 
    }
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        throw new Error('Credenciales incorrectas');
      }
      throw new Error(error.response.data.message || 'Error en la autenticación');
    }
    throw new Error('Error al intentar iniciar sesión');
  }
};

export const createUserApi = async (userData) => {
  try {
    const { data } = await axiosInstance.post('/auth-users', userData)
    return data;
  } catch (error) {
    const { response } = error;
    throw new Error(response?.data?.message || 'No se pudo crear el usuario');
  }
};