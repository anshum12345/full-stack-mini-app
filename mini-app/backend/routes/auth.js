const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { register, login, completeKYC, getProfile } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Multer setup for handling KYC image uploads
const uploadStorage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const uniquePrefix = Date.now();
    cb(null, `${uniquePrefix}-${file.originalname}`);
  }
});

const upload = multer({ storage: uploadStorage });

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.use(authenticateToken);
// Accept multipart form-data with field name 'idImage'
router.post('/kyc', upload.single('idImage'), completeKYC);
router.get('/profile', getProfile);

module.exports = router;
