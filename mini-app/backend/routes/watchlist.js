const express = require('express');
const router = express.Router();
const { addToWatchlist, removeFromWatchlist, getUserWatchlist } = require('../controllers/watchlistController');
const { authenticateToken } = require('../middleware/auth');

// All watchlist routes require authentication
router.use(authenticateToken);

router.post('/', addToWatchlist);
router.delete('/:productId', removeFromWatchlist);
router.get('/', getUserWatchlist);

module.exports = router;
