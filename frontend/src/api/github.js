import axiosInstance from "./axios.config";

export const getRepos = async () => {
  try {
    const response = await axiosInstance.get("apis/github/repos")
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getGithubBranches = async (projectName) => {
  try {
    const response = await axiosInstance.get(`apis/github/${projectName}/branches`);
    return response.data;
  } catch (error) {
    console.error("Error en getGithubBranches:", error);
    throw error;
  }
};

export const getGithubStats = async (projectName, timeRange, branch) => {
  try {
    const response = await axiosInstance.get(`apis/github/${projectName}/github-stats`, {
      params: { range: timeRange, branch }
    });
    return response.data;
  } catch (error) {
    console.error("Error en getGithubStats:", error);
    throw error;
  }
};
