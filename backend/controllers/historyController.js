// controllers/historyController.js
const pool = require("../db");
const axios = require("axios");

const getHistory = async (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res
      .status(400)
      .json({ error: "Both 'from' and 'to' year parameters are required." });
  }

  try {
    const query = `
      WITH per_year AS (
        SELECT 
          rgm.first_release_date_year AS year,
          rg.gid AS rg_id,
          rg.name AS title,
          ac.name AS artist,
          ROW_NUMBER() OVER (
            PARTITION BY rgm.first_release_date_year 
            ORDER BY random()
          ) AS rn
        FROM musicbrainz.release_group rg
        JOIN musicbrainz.release_group_meta rgm ON rgm.id = rg.id
        JOIN musicbrainz.artist_credit ac ON ac.id = rg.artist_credit
        WHERE rgm.first_release_date_year BETWEEN $1 AND $2
      )
      SELECT *
      FROM per_year
      WHERE rn <= 3
      ORDER BY year, title;
    `;

    const { rows } = await pool.query(query, [from, to]);

    // Deduplicate manually in JS (safer than DISTINCT ON)
    const seen = new Set();
    const results = {};

    for (const r of rows) {
      const key = `${r.title.toLowerCase()}-${r.artist.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);

      if (!results[r.year]) results[r.year] = [];
      results[r.year].push({
        id: r.rg_id,
        title: r.title,
        artist: r.artist,
        preview_url: null, // will try Deezer
      });
    }

    // Fetch Deezer previews in parallel (faster)
    await Promise.all(
      Object.values(results).flat().map(async (track) => {
        try {
          const deezerRes = await axios.get("https://api.deezer.com/search", {
            params: { q: `${track.title} ${track.artist}`, limit: 1 },
          });
          if (
            deezerRes.data?.data &&
            deezerRes.data.data.length > 0
          ) {
            track.preview_url = deezerRes.data.data[0].preview || null;
          }
        } catch (e) {
          console.warn(
            `Deezer lookup failed for ${track.title} — ${track.artist}:`,
            e.message
          );
        }
      })
    );

    res.json({ from, to, results });
  } catch (error) {
    console.error("Error in getHistory controller:", error.message);
    res.status(500).json({ error: "Failed to fetch historical data." });
  }
};

module.exports = { getHistory };
