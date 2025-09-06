import axiosInstance from "./axios.config";

export const getRepos = async () => {
  try {
    const response = await axiosInstance.get("apis/github/repos")
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getGithubStats = async (projectName, timeRange) => {
  try {
    // Construir URL completa con query param
    const url = `http://localhost:5000/apis/github/${projectName}/github-stats?range=${timeRange}`;
    console.log("URL para Insomnia:", url);

    const response = await axiosInstance.get(`apis/github/${projectName}/github-stats`, {
      params: { range: timeRange } 
    });

    return response.data;
  } catch (error) {
    console.error("Error en getGithubStats:", error);
    throw error;
  }
};

