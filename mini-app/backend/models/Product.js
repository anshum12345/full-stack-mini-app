const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Stock', 'Mutual Fund', 'ETF', 'Bond'],
    trim: true
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Price per unit is required'],
    min: 0
  },
  peRatio: {
    type: Number,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  symbol: {
    type: String,
    unique: true,
    trim: true,
    uppercase: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
