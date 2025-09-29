const Transaction = require('../models/Transaction');
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');
const Product = require('../models/Product');

// Buy product
const buyProduct = async (req, res) => {
  const session = await Transaction.startSession();
  
  try {
    await session.withTransaction(async () => {
      const { productId, units } = req.body;
      const userId = req.user._id;

      // Validate input
      if (!productId || !units || units <= 0) {
        throw new Error('Invalid product ID or units');
      }

      // Get product details
      const product = await Product.findById(productId).session(session);
      if (!product) {
        throw new Error('Product not found');
      }

      // Calculate total amount
      const totalAmount = units * product.pricePerUnit;

      // Check user's wallet balance
      const user = await User.findById(userId).session(session);
      if (user.walletBalance < totalAmount) {
        throw new Error('Insufficient wallet balance');
      }

      // Create transaction
      const transaction = new Transaction({
        user: userId,
        product: productId,
        transactionType: 'BUY',
        units,
        pricePerUnit: product.pricePerUnit,
        totalAmount
      });

      await transaction.save({ session });

      // Update user's wallet balance
      await User.findByIdAndUpdate(
        userId,
        { $inc: { walletBalance: -totalAmount } },
        { session }
      );

      // Update or create portfolio entry
      const existingPortfolio = await Portfolio.findOne({
        user: userId,
        product: productId
      }).session(session);

      if (existingPortfolio) {
        // Update existing portfolio
        const newTotalUnits = existingPortfolio.totalUnits + units;
        const newTotalInvested = existingPortfolio.totalInvested + totalAmount;
        const newAveragePrice = newTotalInvested / newTotalUnits;

        await Portfolio.findByIdAndUpdate(
          existingPortfolio._id,
          {
            totalUnits: newTotalUnits,
            totalInvested: newTotalInvested,
            averagePrice: newAveragePrice
          },
          { session }
        );
      } else {
        // Create new portfolio entry
        const newPortfolio = new Portfolio({
          user: userId,
          product: productId,
          totalUnits: units,
          totalInvested: totalAmount,
          averagePrice: product.pricePerUnit
        });

        await newPortfolio.save({ session });
      }

      res.status(201).json({
        message: 'Purchase successful',
        transaction: {
          id: transaction._id,
          product: product.name,
          units,
          pricePerUnit: product.pricePerUnit,
          totalAmount,
          timestamp: transaction.createdAt
        }
      });
    });
  } catch (error) {
    console.error('Transaction error:', error);
    res.status(400).json({ message: error.message || 'Transaction failed' });
  } finally {
    await session.endSession();
  }
};

// Sell product (return money)
const sellProduct = async (req, res) => {
  const session = await Transaction.startSession();

  try {
    await session.withTransaction(async () => {
      const { productId, units } = req.body;
      const userId = req.user._id;

      if (!productId || !units || units <= 0) {
        throw new Error('Invalid product ID or units');
      }

      const product = await Product.findById(productId).session(session);
      if (!product) {
        throw new Error('Product not found');
      }

      // Ensure user has enough units to sell
      const portfolio = await Portfolio.findOne({ user: userId, product: productId }).session(session);
      if (!portfolio || portfolio.totalUnits < units) {
        throw new Error('Not enough units to sell');
      }

      const totalAmount = units * product.pricePerUnit;

      // Create transaction
      const transaction = new Transaction({
        user: userId,
        product: productId,
        transactionType: 'SELL',
        units,
        pricePerUnit: product.pricePerUnit,
        totalAmount
      });

      await transaction.save({ session });

      // Credit user's wallet
      await User.findByIdAndUpdate(
        userId,
        { $inc: { walletBalance: totalAmount } },
        { session }
      );

      // Update portfolio entry (reduce units and invested proportionally)
      const remainingUnits = portfolio.totalUnits - units;
      const remainingInvested = portfolio.totalInvested * (remainingUnits / portfolio.totalUnits);

      if (remainingUnits === 0) {
        await Portfolio.findByIdAndDelete(portfolio._id, { session });
      } else {
        await Portfolio.findByIdAndUpdate(
          portfolio._id,
          {
            totalUnits: remainingUnits,
            totalInvested: remainingInvested,
            averagePrice: remainingUnits > 0 ? remainingInvested / remainingUnits : 0
          },
          { session }
        );
      }

      res.status(201).json({
        message: 'Sell successful',
        transaction: {
          id: transaction._id,
          product: product.name,
          units,
          pricePerUnit: product.pricePerUnit,
          totalAmount,
          timestamp: transaction.createdAt
        }
      });
    });
  } catch (error) {
    console.error('Sell error:', error);
    res.status(400).json({ message: error.message || 'Sell failed' });
  } finally {
    await session.endSession();
  }
};

// Get user transactions
const getUserTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('product', 'name symbol category')
      .sort({ createdAt: -1 });

    res.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  buyProduct,
  sellProduct,
  getUserTransactions
};
