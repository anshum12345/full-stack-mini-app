const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, createProduct, updateProduct } = require('../controllers/productController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Protected routes (Admin only - for now, accessible to all authenticated users)
router.use(authenticateToken);
router.post('/', createProduct);
router.put('/:id', updateProduct);

module.exports = router;
