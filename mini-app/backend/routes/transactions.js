const express = require('express');
const router = express.Router();
const { buyProduct, sellProduct, getUserTransactions } = require('../controllers/transactionController');
const { authenticateToken, requireKYC } = require('../middleware/auth');

// All transaction routes require authentication and KYC
router.use(authenticateToken);
router.use(requireKYC);

router.post('/buy', buyProduct);
// Accept both body and param-based sell calls
router.post('/sell', sellProduct);
router.post('/sell/:productId', (req, res, next) => {
  // Normalize param into body so controller can read it
  req.body = Object.assign({}, req.body, { productId: req.params.productId });
  return sellProduct(req, res, next);
});
router.get('/', getUserTransactions);

module.exports = router;
