import axiosInstance from "./axios.config";

export const getProjectsByPlatform = async (platform) => {
  let endpoint;

  switch (platform) {
    case "github":
      endpoint = "/apis/github/repos";
      break;
    case "facebook":  
      endpoint = "/apis/facebook/pages"; 
      break;
    case "instagram":
      endpoint = "/apis/instagram/pages";
      break;
    case "twitter":
      endpoint = "/apis/twitter/pages";
      break;
    case "google-analytics":
      endpoint = "/apis/ga/projects"; 
      break;
    default:
      throw new Error("Plataforma no soportada");
  }

  const res = await axiosInstance.get(endpoint);
  return res.data;
};

export const updateProjectIntegrations = async (projectId, { toCreate = [], toUpdate = [], toDelete = [] }) => {
  try {
    const res = await axiosInstance.put(`/apis/project-integration/${projectId}/integrations`, {
      toCreate,
      toUpdate,
      toDelete,
    });

    return res.data;
  } catch (err) {
    console.error('Error actualizando integraciones:', err);
    throw err;
  }
};
