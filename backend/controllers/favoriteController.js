// controllers/favoriteController.js
const pool = require("../db");

const { getPreviewUrl } = require("../services/deezerService");

exports.recommendByFavorites = async (req, res) => {
  const { tracks } = req.body; // expect ["track1", "track2", ...]
  if (!Array.isArray(tracks) || tracks.length === 0) {
    return res.status(400).json({ error: "Provide 1–3 favorite track titles." });
  }

  try {
    // 1. Get tags for given tracks
    const tagQuery = `
      SELECT DISTINCT t.name
      FROM musicbrainz.recording r
      JOIN musicbrainz.release re ON re.artist_credit = r.artist_credit
      JOIN musicbrainz.release_group rg ON rg.id = re.release_group
      JOIN musicbrainz.release_group_tag rgt ON rgt.release_group = rg.id
      JOIN musicbrainz.tag t ON t.id = rgt.tag
      WHERE r.name = ANY($1)
        AND t.name IS NOT NULL
      LIMIT 50;
    `;
    const { rows: tags } = await pool.query(tagQuery, [tracks]);

    if (tags.length === 0) {
      return res.json({ results: [] });
    }

    // 2. Pick top tags (weighted by frequency)
    const tagCounts = {};
    for (const { name } of tags) {
      tagCounts[name] = (tagCounts[name] || 0) + 1;
    }
    const sortedTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);

    // Take the top 3 tags only to reduce noise
    const topTags = sortedTags.slice(0, 7);

    // 3. Recommend recordings related to these tags
    const recQuery = `
      SELECT *
      FROM (
        SELECT
          r.id,
          r.gid,
          r.name AS title,
          ac.name AS artist,
          r.comment AS disambiguation,
          ROW_NUMBER() OVER (PARTITION BY ac.name ORDER BY random()) AS rn
        FROM musicbrainz.recording r
        JOIN musicbrainz.artist_credit ac ON ac.id = r.artist_credit
        JOIN musicbrainz.release re ON re.artist_credit = ac.id
        JOIN musicbrainz.release_group rg ON rg.id = re.release_group
        JOIN musicbrainz.release_group_tag rgt ON rgt.release_group = rg.id
        JOIN musicbrainz.tag t ON t.id = rgt.tag
        WHERE t.name = ANY($1)
          AND r.name <> ALL($2)
      ) sub
      WHERE rn = 1
      ORDER BY random()
      LIMIT 20;
    `;
    const { rows } = await pool.query(recQuery, [topTags, tracks]);

    // enrich results with Deezer previewUrl
    const enriched = await Promise.all(
      rows.map(async (row) => {
        const previewUrl = await getPreviewUrl(row.title, row.artist);
        return {...row, previewUrl };
      })
    );

    res.json({
      tags: topTags,
      results: enriched,
    });
  } catch (err) {
    console.error("Error in recommendFromFavorites:", err.message);
    res.status(500).json({ error: "Failed to generate recommendations." });
  }
};
