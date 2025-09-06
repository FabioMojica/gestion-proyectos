import axios from "axios";
import { refreshTwitterToken } from "../../utils/refreshTwitterToken.js";

const { TWITTER_TOKEN, TWITTER_REFRESH_TOKEN } = process.env;

export const getTwitterUser = async (req, res) => {
  try {
    let token = TWITTER_TOKEN;

    // 1️⃣ Intentamos llamar con el token actual
    try {
      const response = await axios.get("https://api.twitter.com/2/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = response.data.data;

      return res.status(200).json({
        id: user.id,
        name: user.name,
        username: user.username,
        url: `https://twitter.com/${user.username}`,
      });
    } catch (err) {
      if (err.response?.status === 401) {
        // Token expirado, refrescar
        token = await refreshTwitterToken(TWITTER_REFRESH_TOKEN);

        // Llamada con token nuevo
        const response = await axios.get("https://api.twitter.com/2/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const user = response.data.data;

        return res.status(200).json({
          id: user.id,
          name: user.name,
          username: user.username,
          url: `https://twitter.com/${user.username}`,
        });
      }
      throw err; // otro error
    }
  } catch (error) {
    console.error("Error obteniendo usuario de Twitter:", error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      message: "No se pudo obtener el usuario de Twitter",
      error: error.response?.data || error.message,
    });
  }
};
