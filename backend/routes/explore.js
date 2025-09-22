
const express = require('express');
const router = express.Router();
const { exploreByGenre } = require('../controllers/exploreController');

router.get('/genre', exploreByGenre);

module.exports = router;
