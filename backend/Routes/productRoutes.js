// backend/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // <-- CHECK THIS PATH

// --- MOCK PRODUCT DATA (To ensure the DB has items on first run) ---
const mockProducts = [
  { name: 'Wireless Mouse', price: 25.00 },
  { name: 'Mechanical Keyboard', price: 85.50 },
  { name: '4K Monitor', price: 399.99 },
  { name: 'USB-C Hub', price: 45.00 },
  { name: 'Gaming Headset', price: 59.99 },
  { name: 'Webcam 1080p', price: 35.00 }
];

// Helper function to insert mock data if the collection is empty
const ensureProductsExist = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    console.log('Inserting mock products...');
    await Product.insertMany(mockProducts);
    console.log('Mock products inserted!');
  }
};
ensureProductsExist();



// backend/routes/productRoutes.js (around line 32)

// @route   GET /api/products
// @desc    Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    // CRITICAL: Ensure you are sending JSON with explicit status 200
    return res.status(200).json(products); 
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;