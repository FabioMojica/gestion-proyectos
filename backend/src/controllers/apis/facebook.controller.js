import axios from "axios";
import dotenv from 'dotenv';

dotenv.config();

const { FACEBOOK_TOKEN } = process.env;

export const getPages = async (req, res) => {
  try {
    const url = `https://graph.facebook.com/v20.0/me/accounts?fields=id,name,picture&access_token=${FACEBOOK_TOKEN}`;
    const response = await axios.get(url);

    const projects = response.data.data.map((page) => ({
      id: page.id,
      name: page.name,
      picture: page.picture?.data?.url || null,
      access_token: page.access_token, 
    }));

    res.json(projects);
  } catch (error) {
    console.error("Error al obtener páginas de Facebook:", error.response?.data || error.message);
    res.status(500).json({ error: "No se pudieron obtener las páginas de Facebook" });
  }
};