const Portfolio = require('../models/Portfolio');
const Product = require('../models/Product');

// Get user portfolio
const getUserPortfolio = async (req, res) => {
  try {
    const portfolios = await Portfolio.find({ user: req.user._id })
      .populate('product', 'name symbol category pricePerUnit')
      .sort({ updatedAt: -1 });

    // Calculate current values and returns
    const portfolioWithReturns = portfolios.map(portfolio => {
      const currentValue = portfolio.totalUnits * portfolio.product.pricePerUnit;
      const returns = currentValue - portfolio.totalInvested;
      const returnPercentage = (returns / portfolio.totalInvested) * 100;

      return {
        id: portfolio._id,
        product: portfolio.product,
        totalUnits: portfolio.totalUnits,
        averagePrice: portfolio.averagePrice,
        totalInvested: portfolio.totalInvested,
        currentValue,
        returns,
        returnPercentage
      };
    });

    // Calculate total portfolio value
    const totalInvested = portfolios.reduce((sum, p) => sum + p.totalInvested, 0);
    const totalCurrentValue = portfolioWithReturns.reduce((sum, p) => sum + p.currentValue, 0);
    const totalReturns = totalCurrentValue - totalInvested;
    const totalReturnPercentage = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;

    res.json({
      portfolios: portfolioWithReturns,
      summary: {
        totalInvested,
        totalCurrentValue,
        totalReturns,
        totalReturnPercentage
      }
    });
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getUserPortfolio
};
