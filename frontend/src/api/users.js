import axiosInstance from "./axios.config";

export const fetchAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/auth-users/users');
    return response.data;
  } catch (error) {
    console.error('Error al obtener todos los usuarios:', error);
    throw error; 
  }
};

export const fetchUsers= async () => {
  try {
    const response = await axiosInstance.get('/auth-users/coordinators');
    return response.data;
  } catch (error) {
    console.error('Error al obtener coordinadores:', error);
    throw error;
  }
};

export const fetchUserByEmail = async (email) => {
  try {
    const response = await axiosInstance.get(`/auth-users/users/${encodeURIComponent(email)}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener el usuario por email:', error);
    throw error;
  }
};

export const updateUser = async (email, data) => {
  try {
    const isFormData = data instanceof FormData;
    
    const response = await axiosInstance.patch(
      `/auth-users/users/${encodeURIComponent(email)}`, data);

    return response.data;
  } catch (error) {
    console.error('Error al actualizar el coordinador:', error);
    throw error;
  }
};

export const deleteUserByEmail = async ({ email, password, requesterEmail }) => {
  try {
    const response = await axiosInstance.delete(
      `/auth-users/users/${encodeURIComponent(email)}`,
      {
        data: { password, requesterEmail },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al eliminar el usuario:', error);
    throw error;
  }
};

