const Product = require('../models/Product');

const seedProducts = async () => {
  try {
    const products = [
      {
        name: 'Reliance Industries',
        symbol: 'RELIANCE',
        category: 'Stock',
        pricePerUnit: 2450.50,
        peRatio: 18.5,
        description: 'Leading conglomerate with diversified business interests'
      },
      {
        name: 'TCS',
        symbol: 'TCS',
        category: 'Stock',
        pricePerUnit: 3850.75,
        peRatio: 25.2,
        description: 'Leading IT services and consulting company'
      },
      {
        name: 'HDFC Bank',
        symbol: 'HDFCBANK',
        category: 'Stock',
        pricePerUnit: 1650.25,
        peRatio: 15.8,
        description: 'Premier private sector bank in India'
      },
      {
        name: 'SBI Bluechip Fund',
        symbol: 'SBIBLUECHIP',
        category: 'Mutual Fund',
        pricePerUnit: 125.50,
        description: 'Large-cap equity mutual fund'
      },
      {
        name: 'Axis Midcap Fund',
        symbol: 'AXISMIDCAP',
        category: 'Mutual Fund',
        pricePerUnit: 89.75,
        description: 'Mid-cap equity mutual fund'
      }
    ];

    for (const productData of products) {
      await Product.findOneAndUpdate(
        { symbol: productData.symbol },
        productData,
        { upsert: true, new: true }
      );
    }

    console.log('Products seeded successfully');
  } catch (error) {
    console.error('Error seeding products:', error);
  }
};

module.exports = { seedProducts };
