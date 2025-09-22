// backend/services/deezerService.js
const axios = require("axios");

/**
 * Search Deezer API for a track preview by title + artist
 * @param {string} title - Track title
 * @param {string} artist - Artist name
 * @returns {Promise<string|null>} Preview URL or null
 */
async function getPreviewUrl(title, artist) {
  try {
    const q = encodeURIComponent(`${title} ${artist}`);
    const url = `https://api.deezer.com/search?q=${q}&limit=1`;

    const res = await axios.get(url, { timeout: 5000 });
    
    const data = res.data;

    if (data.error) {
      console.error("Deezer API error object:", data.error);
      return null;
    }

    if (data.data && data.data.length > 0) {
      return data.data[0].preview || null;
    }
    return null;
  } catch (err) {
    console.error("Deezer API error:", err.message);
    return null;
  }
}

module.exports = { getPreviewUrl };
