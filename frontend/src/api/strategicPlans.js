import axiosInstance from "./axios.config";

export const getAllStrategicPlans = async () => {
  try {
    const response = await axiosInstance.get('/strategic-plans');
    console.log("ccccccccccccccccc", response)
    return response.data;
  } catch (error) {
    console.error('Error al cargar los planes estratégicos:', error);
    throw error;
  }
}

export const getStrategicPlanByYear = async (year) => {
  try {
    console.log("llamando")
    const response = await axiosInstance.get(`/strategic-plans/${year}`);
    console.log(response)
    return response.data;
  } catch (error) {
    console.error('Error al cargar el plan estratégico:', error);
    throw error;
  }
}

export const createStrategicPlan = async (year, payload) => {
  try {
    const response = await axiosInstance.post(`/strategic-plans/${year}`, payload);
    return response.data; 
  } catch (error) {
    console.error('Error al crear el nuevo plan estratégico:', error);
    throw error; 
  }
};

export const updateStrategicPlan = async (year, payload) => {
   try {
    const response = await axiosInstance.patch(`/strategic-plans/${year}`, payload);
    return response.data;
  } catch (error) {
    console.error('Error al actualizar el plan estratégico:', error);
    throw error;
  }
};

export const deleteStrategicPlanByYear = async (year) => {
  try {
    const response = await axiosInstance.delete(`/strategic-plans/${year}`);
    return response.data;
  } catch (error) {
    console.error('Error al eliminar el plan estratégico:', error);
    throw error;
  }
};

// Misión
export const saveMission = async (missionText) => {
  try {
    const response = await axiosInstance.post('/strategic-plan/mission', { missionText });
    return response.data;
  } catch (error) {
    console.error('Error guardando misión:', error);
    throw error;
  }
};

// Objetivos
export const createTarget = async (targetData) => {
  try {
    const response = await axiosInstance.post('/targets', targetData);
    return response.data;
  } catch (error) {
    console.error('Error creando objetivo:', error);
    throw error;
  }
};

export const updateTarget = async (targetId, targetData) => {
  try {
    const response = await axiosInstance.put(`/targets/${targetId}`, targetData);
    return response.data;
  } catch (error) {
    console.error('Error actualizando objetivo:', error);
    throw error;
  }
};

export const deleteTarget = async (targetId) => {
  try {
    const response = await axiosInstance.delete(`/targets/${targetId}`);
    return response.data;
  } catch (error) {
    console.error('Error eliminando objetivo:', error);
    throw error;
  }
};

// Programas
export const createProgram = async (targetId, programData) => {
  try {
    const response = await axiosInstance.post(`/targets/${targetId}/programs`, programData);
    return response.data;
  } catch (error) {
    console.error('Error creando programa:', error);
    throw error;
  }
};

export const updateProgram = async (programId, programData) => {
  try {
    const response = await axiosInstance.put(`/programs/${programId}`, programData);
    return response.data;
  } catch (error) {
    console.error('Error actualizando programa:', error);
    throw error;
  }
};

export const deleteProgram = async (programId) => {
  try {
    const response = await axiosInstance.delete(`/programs/${programId}`);
    return response.data;
  } catch (error) {
    console.error('Error eliminando programa:', error);
    throw error;
  }
};

// Proyectos
export const createProject = async (programId, projectData) => {
  try {
    const response = await axiosInstance.post(`/programs/${programId}/projects`, projectData);
    return response.data;
  } catch (error) {
    console.error('Error creando proyecto:', error);
    throw error;
  }
};

export const updateProject = async (projectId, projectData) => {
  try {
    const response = await axiosInstance.put(`/projects/${projectId}`, projectData);
    return response.data;
  } catch (error) {
    console.error('Error actualizando proyecto:', error);
    throw error;
  }
};

export const deleteProject = async (projectId) => {
  try {
    const response = await axiosInstance.delete(`/projects/${projectId}`);
    return response.data;
  } catch (error) {
    console.error('Error eliminando proyecto:', error);
    throw error;
  }
};
