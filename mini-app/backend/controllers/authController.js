const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// Register user
const register = async (req, res) => {
  try {
    const { name, email, password, panNumber } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { panNumber }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: existingUser.email === email ? 'Email already registered' : 'PAN number already registered' 
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      panNumber
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isKycCompleted: user.isKycCompleted
      }
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (error.code === 11000) {
      // Duplicate key error
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ message: `${field.charAt(0).toUpperCase() + field.slice(1)} already registered` });
    }
    console.error('Registration error:', error.stack || error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isKycCompleted: user.isKycCompleted,
        walletBalance: user.walletBalance
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Complete KYC
const completeKYC = async (req, res) => {
  try {
    const userId = req.user._id;
    // When multipart is used, req.body may be empty. Prefer file path if available
    const idImagePath = req.file ? `/uploads/${req.file.filename}` : (req.body && req.body.idImagePath);

    // Build safe update payload without referencing an undefined variable
    const updatePayload = { isKycCompleted: true };
    if (idImagePath) {
      updatePayload.idImagePath = idImagePath;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updatePayload,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'KYC completed successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isKycCompleted: user.isKycCompleted
      }
    });
  } catch (error) {
    console.error('KYC completion error:', error);
    res.status(500).json({ message: 'Server error during KYC completion' });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ user });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  completeKYC,
  getProfile
};
