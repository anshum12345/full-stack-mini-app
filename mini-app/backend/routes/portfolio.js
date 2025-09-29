const express = require('express');
const router = express.Router();
const { getUserPortfolio } = require('../controllers/portfolioController');
const { authenticateToken, requireKYC } = require('../middleware/auth');

// All portfolio routes require authentication and KYC
router.use(authenticateToken);
router.use(requireKYC);

router.get('/', getUserPortfolio);

module.exports = router;
