import axiosInstance from "./axios.config";

export const fetchAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/auth-users/users');
    return response.data;
  } catch (error) {
    throw error; 
  }
};

export const fetchUsers= async () => {
  try {
    const response = await axiosInstance.get('/auth-users/coordinators');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchUserByEmail = async (email) => {
  try {
    const response = await axiosInstance.get(`/auth-users/users/${encodeURIComponent(email)}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateUser = async (email, data) => {
  try {    
    const response = await axiosInstance.patch(`/auth-users/users/${encodeURIComponent(email)}`, data);
    return response.data;
  } catch (error) {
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
    throw error;
  }
};

