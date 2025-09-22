// controllers/exploreController.js
const pool = require("../db");

const { getPreviewUrl } = require("../services/deezerService");

const exploreByGenre = async (req, res) => {
  const { genre } = req.query;
  if (!genre) {
    return res.status(400).json({ error: "Genre query parameter is required." });
  }

  try {
    const query = `
      WITH pool AS (
        SELECT
          rg.id AS rg_id,
          rg.gid::text AS id,
          rg.name AS title,
          a.name AS artist,
          rg.comment AS disambiguation,
          rgt.count AS tag_count
        FROM release_group rg
        JOIN artist_credit ac ON rg.artist_credit = ac.id
        JOIN artist_credit_name acn ON acn.artist_credit = ac.id
        JOIN artist a ON acn.artist = a.id
        JOIN release_group_tag rgt ON rgt.release_group = rg.id
        JOIN tag t ON t.id = rgt.tag
        WHERE t.name ILIKE $1
        ORDER BY rgt.count DESC
        LIMIT 200
      )
      SELECT
        pool.id,
        pool.title,
        pool.artist,
        pool.disambiguation,
        pool.tag_count,
        MIN(r.length) AS length
      FROM pool
      JOIN release rls ON rls.release_group = pool.rg_id
      JOIN medium m ON m.release = rls.id
      JOIN track tr ON tr.medium = m.id
      JOIN recording r ON r.id = tr.recording
      GROUP BY pool.id, pool.title, pool.artist, pool.disambiguation, pool.tag_count
      ORDER BY RANDOM()
      LIMIT 12;
    `;

    const { rows } = await pool.query(query, [genre]);

    // enrich results with Deezer previewUrl
    const enriched = await Promise.all(
      rows.map(async (row) => {
        const previewUrl = await getPreviewUrl(row.title, row.artist);
        return {
          id: row.id,
          title: row.title,
          length: row.length,
          artist: row.artist,
          disambiguation: row.disambiguation || "",
          length: row.length || null,
          score: Math.min(100, row.tag_count ? row.tag_count : 50),
          previewUrl,
        };
      })
    );

    res.json({ genre, results: enriched });
  } catch (error) {
    console.error("Error in exploreByGenre controller:", error.message);
    res.status(500).json({ error: "Failed to explore by tag/genre." });
  }
};

module.exports = {
  exploreByGenre,
};
