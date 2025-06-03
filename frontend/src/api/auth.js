import axiosInstance from "./axios.config";

export const loginUserApi = async (userData) => {
  try {
    const response = await axiosInstance.post('/auth/login', userData);

    if (response.status === 200) {
      return response.data; 
    } else {
      console.error('Error en el login', response.data);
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

export const createCoordinatorApi = async (userData) => {
  try {
    const { data } = await axiosInstance.post('/auth-users', userData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  } catch (error) {
    const { response } = error;
    console.error('Error al crear coordinador:', response?.data || error.message);
    throw new Error(response?.data?.message || 'No se pudo crear el coordinador');
  }
};