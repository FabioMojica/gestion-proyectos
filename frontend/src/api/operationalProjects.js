import axiosInstance from "./axios.config";

export const createOperationalProject = async (projectData) => {
  try {
    const response = await axiosInstance.post('/operational-projects/create', projectData);
    return response.data;
  } catch (error) {
    console.error('Error al crear el proyecto:', error);
    throw error;
  }
};

export const fetchAllOperationalProjects = async () => {
  try {
    const response = await axiosInstance.get('/operational-projects');
    return response.data;
  } catch (error) {
    console.error('Error al obtener los proyectos operativos:', error);
    throw error;
  }
};

export const fetchProjectById = async (id) => {
  console.log(id)
  try {
    const response = await axiosInstance.get(`/operational-projects/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener el proyecto por ID:', error);
    throw error;
  }
};

export const deleteProjectById = async (id) => {
  try {
    const response = await axiosInstance.delete(`/operational-projects/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error al borrar el proyecto por ID:', error);
    throw error;
  }
};

export const fetchOperationalPlanOfProject = async (id) => {
  console.log(id)
  try {
    const response = await axiosInstance.get(`/operational-projects/complete-project/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener el proyecto por ID:', error);
    throw error;
  }
};

export const saveOperationalRowsApi = async (projectId, rowsPayload) => {
  try {
    const response = await axiosInstance.post(
      `/operational-projects/complete-project/save-rows/${projectId}`,
      rowsPayload
    );
    return response.data;
  } catch (error) {
    console.error("Error al guardar filas operativas:", error);
    throw error;
  }
};

export const deleteOperationalPlanning = async (projectId) => {
  try {
    const response = await axiosInstance.delete(`/operational-projects/delete-operational-planning/${projectId}`);
    return response.data;
  } catch (error) {
    console.error("Error al guardar filas operativas:", error);
    throw error;
  }
}

export const updateProject = async (id, updatedData, file = null) => {
  try {
    const formData = new FormData();
    formData.append('name', updatedData.name);
    formData.append('description', updatedData.description);
    formData.append('image_url', updatedData.image_url || '');

    if (file) {
      formData.append('file', file);
    } else if (updatedData.image_url === '') {
      formData.append('remove_image', 'true');
    }

    const response = await axiosInstance.patch(`/operational-projects/${id}`, formData);

    return response.data;
  } catch (error) {
    console.error('Error al actualizar el proyecto:', error);
    throw error;
  }
};

export const removeResponsible = async (projectId, responsibleId) => {
  try {
    const response = await axiosInstance.delete(`/operational-projects/delete-responsible/${projectId}/responsibles/${responsibleId}`);
    return response.data;
  } catch (error) {
    console.error('Error al eliminar responsable:', error);
    throw error;
  }
};

export const assignProjectResponsibles = async ({ projectId, responsibles }) => {
  try {
    const response = await axiosInstance.post(
      `/operational-projects/assign-responsible/${projectId}`,
      { responsibles }
    );
    return response.data;
  } catch (error) {
    console.error('Error al asignar responsables:', error);
    throw error;
  }
};


