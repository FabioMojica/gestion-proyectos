import axiosInstance from "./axios.config";

export const fetchCoordinators = async () => {
  try {
    const response = await axiosInstance.get('/auth-users/coordinators');
    return response.data;
  } catch (error) {
    console.error('Error al obtener coordinadores:', error);
    throw error;
  }
};

export const fetchCoordinatorByEmail = async (email) => {
  try {
    const response = await axiosInstance.get(`/auth-users/coordinators/${encodeURIComponent(email)}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener el coordinador por email:', error);
    throw error;
  }
};

export const updateCoordinator = async (email, data) => {
  try {
    const isFormData = data instanceof FormData;

    const headers = isFormData
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' };

    const response = await axiosInstance.patch(
      `/auth-users/coordinators/${encodeURIComponent(email)}`,
      data,
      { headers }
    );

    return response.data;
  } catch (error) {
    console.error('Error al actualizar el coordinador:', error);
    throw error;
  }
};
