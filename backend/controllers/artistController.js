// controllers/artistController.js
const pool = require("../db");

// Normalize score into 0–100 scale
function normalizeScore(similarity, popularity) {
  // similarity: 0–1 (from pg_trgm)
  // popularity: number of tag votes (can be thousands)
  // combine both into a weighted score
  const simScore = similarity * 80; // similarity is the main factor
  const popScore = Math.log(1 + popularity) * 20; // dampened growth
  let finalScore = simScore + popScore;

  if (finalScore > 100) finalScore = 100;
  return Math.round(finalScore);
}

function processArtistResults(rows, searchTerm) {
  return rows.map((artist) => ({
    id: artist.gid,                          // UUID (MBID)
    name: artist.name,
    disambiguation: artist.comment || "",
    country: artist.country || "",
    type: artist.type_name || "",
    tags: artist.tags || [],
    score: normalizeScore(artist.similarity, artist.popularity),
  }));
}

exports.searchArtist = async (req, res) => {
  const { name, type, country, tag } = req.query;
  if (!name) return res.status(400).json({ error: "Missing artist name" });

  try {
    let query = `
      SELECT
        a.gid,
        a.name,
        a.comment,
        COALESCE(ic.code, '') AS country,
        at.name AS type_name,
        t.tags,
        pop.popularity,
        SIMILARITY(a.name, CAST($1 AS TEXT)) AS similarity
      FROM artist a
      LEFT JOIN artist_type at ON a.type = at.id
      LEFT JOIN area ar ON a.area = ar.id
      LEFT JOIN iso_3166_1 ic ON ar.id = ic.area

      -- get tags (array of top 5)
      LEFT JOIN LATERAL (
        SELECT ARRAY(
          SELECT t2.name
          FROM artist_tag atg2
          JOIN tag t2 ON atg2.tag = t2.id
          WHERE atg2.artist = a.id
          ORDER BY atg2.count DESC
          LIMIT 5
        ) AS tags
      ) t ON TRUE

      -- get popularity (sum of tag counts)
      LEFT JOIN LATERAL (
        SELECT COALESCE(SUM(atg3.count), 0) AS popularity
        FROM artist_tag atg3
        WHERE atg3.artist = a.id
      ) pop ON TRUE

      WHERE SIMILARITY(a.name, CAST($1 AS TEXT)) > 0.2
    `;

    const values = [name];
    let paramIndex = 2;

    if (type) {
      query += ` AND at.name = $${paramIndex}`;
      values.push(type);
      paramIndex++;
    }
    if (country) {
      query += ` AND EXISTS (
        SELECT 1 FROM iso_3166_1 ic2
        WHERE ic2.area = ar.id AND ic2.code = $${paramIndex}
      )`;
      values.push(country);
      paramIndex++;
    }
    if (tag) {
      query += `
        AND EXISTS (
          SELECT 1
          FROM artist_tag atg4
          JOIN tag t3 ON atg4.tag = t3.id
          WHERE atg4.artist = a.id AND t3.name ILIKE $${paramIndex}
        )
      `;
      values.push(tag);
      paramIndex++;
    }

    query += `
      ORDER BY SIMILARITY(a.name, CAST($1 AS TEXT)) DESC, pop.popularity DESC
      LIMIT 20
    `;

    const result = await pool.query(query, values);
    res.json(processArtistResults(result.rows, name));
  } catch (error) {
    console.error("Error in searchArtist controller:", error.message);
    res.status(500).json({ error: "Failed to query MusicBrainz database." });
  }
};
