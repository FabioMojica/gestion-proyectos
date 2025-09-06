import axios from "axios";
import dotenv from 'dotenv';
import { normalizeGetAPIsData } from "../../utils/normalizeGetAPIsData.js";

dotenv.config();

const { GITHUB_ORG, GITHUB_TOKEN } = process.env;

export const getGitHubRepos = async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.github.com/users/${GITHUB_ORG}/repos`,
      {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    const normalized = normalizeGetAPIsData('github', response.data);
    return res.json(normalized);
  } catch (err) {
    console.error("Error al conectar con GitHub:", err.response?.data || err.message);
    return res.status(500).json({ error: "Error al obtener datos de GitHub" });
  }
};

export const getGithubStats = async (req, res) => {
  try {
    const { projectName } = req.params;
    const { range } = req.query;

    if (!projectName) {
      return res.status(400).json({ error: "Se requiere el nombre del proyecto" });
    }

    let url = `https://api.github.com/repos/${GITHUB_ORG}/${projectName}/commits`;

    if (range) {
      const since = new Date();

      switch (range) {
        case "monthly":
          since.setMonth(since.getMonth() - 1);
          break;
        case "weekly":
          since.setDate(since.getDate() - 7);
          break;
        case "six_months":
          since.setMonth(since.getMonth() - 6);
          break;
        case "all":
          break;
        default:
          return res.status(400).json({ error: "Rango de tiempo inválido" });
      }

      if (range !== "all") {
        url += `?since=${since.toISOString()}`;
      }
    }

    const commitsResponse = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
      },
    });

    return res.json({
      commitsCount: commitsResponse.data.length,
      commits: commitsResponse.data,
    });

  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: "Repositorio no encontrado en GitHub" });
    }

    console.error("Error al obtener estadísticas de GitHub:", err.response?.data || err.message);
    return res.status(500).json({ error: "Error al obtener estadísticas de GitHub" });
  }
};