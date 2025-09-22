// app.js
require("dotenv").config();

const express = require('express');
const app = express();
const cors = require("cors");
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./utils/swagger.json');
const pool = require("./db");

const artistRoutes = require('./routes/artists');
const exploreRoutes = require('./routes/explore');
const historyRoutes = require('./routes/history'); 
const favoriteRoutes = require('./routes/favorite');

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/artists', artistRoutes);
app.use('/api/explore', exploreRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/favorites', favoriteRoutes);
// DB test route
app.get("/api/testdb", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() as now");
    res.json({ time: result.rows[0].now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Welcome to NextTrack API prototype');
});

// Start Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app; // Export app for Jest tests