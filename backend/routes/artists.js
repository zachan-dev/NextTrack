// routes/artists.js
const express = require('express');
const router = express.Router();
const { searchArtist } = require('../controllers/artistController');

// @route   GET /api/artists/search
// @desc    Search for artists by name
router.get('/search', searchArtist);

module.exports = router;
