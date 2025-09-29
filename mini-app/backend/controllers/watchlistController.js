const Watchlist = require('../models/Watchlist');
const Product = require('../models/Product');

// Add product to watchlist
const addToWatchlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user._id;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if already in watchlist
    const existingWatchlist = await Watchlist.findOne({
      user: userId,
      product: productId
    });

    if (existingWatchlist) {
      return res.status(400).json({ message: 'Product already in watchlist' });
    }

    // Add to watchlist
    const watchlistItem = new Watchlist({
      user: userId,
      product: productId
    });

    await watchlistItem.save();

    res.status(201).json({
      message: 'Product added to watchlist',
      watchlistItem: {
        id: watchlistItem._id,
        product: product
      }
    });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Remove product from watchlist (accepts productId or watchlist item id)
const removeFromWatchlist = async (req, res) => {
  try {
    const { productId } = req.params; // may be product id or watchlist id
    const userId = req.user._id;

    // First attempt: delete by product id for this user
    let watchlistItem = await Watchlist.findOneAndDelete({
      user: userId,
      product: productId
    });

    // Fallback: treat param as watchlist item id
    if (!watchlistItem) {
      watchlistItem = await Watchlist.findOneAndDelete({
        _id: productId,
        user: userId
      });
    }

    if (!watchlistItem) {
      return res.status(404).json({ message: 'Product not found in watchlist' });
    }

    res.json({ message: 'Product removed from watchlist' });
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user watchlist
const getUserWatchlist = async (req, res) => {
  try {
    const watchlist = await Watchlist.find({ user: req.user._id })
      .populate('product', 'name symbol category pricePerUnit peRatio description')
      .sort({ createdAt: -1 });

    res.json({ watchlist });
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  addToWatchlist,
  removeFromWatchlist,
  getUserWatchlist
};
