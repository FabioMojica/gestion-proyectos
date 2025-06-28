import axiosInstance from "./axios.config";

export const getAllStrategicPlans = async () => {
  try {
    const response = await axiosInstance.get('/strategic-plans');
    return response.data;
  } catch (error) {
    throw error;
  }
}

export const getStrategicPlanByYear = async (year) => {
  try {
    const response = await axiosInstance.get(`/strategic-plans/${year}`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

export const updateStrategicPlan = async (year, payload) => {
   try {
    const response = await axiosInstance.put(`/strategic-plans/${year}`, payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteStrategicPlanByYear = async (year) => {
  try {
    const response = await axiosInstance.delete(`/strategic-plans/${year}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
