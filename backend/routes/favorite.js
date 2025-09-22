const express = require('express');
const router = express.Router();
const { recommendByFavorites } = require('../controllers/favoriteController');

router.post('/recommend', recommendByFavorites);

module.exports = router;