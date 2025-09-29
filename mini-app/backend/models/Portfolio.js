const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  totalUnits: {
    type: Number,
    default: 0,
    min: 0
  },
  averagePrice: {
    type: Number,
    default: 0,
    min: 0
  },
  totalInvested: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Ensure unique combination of user and product
portfolioSchema.index({ user: 1, product: 1 }, { unique: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
