import axiosInstance from "./axios.config";

export const loginUserApi = async (userData) => {
  try {
    const response = await axiosInstance.post('/auth/login', userData);
    console.log(response);

    if (response.status === 200) {
      return response.data; 
    } else {
      console.error('Error en el login', response.data);
      return null; 
    }
  } catch (error) {
    console.log(error);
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
    console.error('Error al crear usuario:', response?.data || error.message);
    throw new Error(response?.data?.message || 'No se pudo crear el usuario');
  }
};