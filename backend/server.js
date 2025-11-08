// backend/server.js

// 1. IMPORT NECESSARY MODULES
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// 2. INITIALIZE EXPRESS APP
const app = express();
const PORT = process.env.PORT || 5000; // Server will run on port 5000

// 3. MIDDLEWARE SETUP
// Enable CORS for frontend communication
app.use(cors()); 

// Allows the server to parse incoming JSON data from requests
app.use(express.json());

// 4. MONGODB CONNECTION SETUP (Using Mongoose)
// NOTE: You must have a local MongoDB instance running (or use MongoDB Atlas)
const DB_URI = 'mongodb://localhost:27017/vibe-ecom-db';

mongoose.connect(DB_URI)
  .then(() => console.log('✅ MongoDB Connection Successful!'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    // Exit process if DB connection fails
    process.exit(1); 
  });


// 5. BASE ROUTE (TESTING)
app.get('/', (req, res) => {
  res.send('Vibe E-Com Cart Backend Running! Ready for API routes.');
});


// 6. API ROUTE HANDLERS (Will be added here in the next step)
const productRoutes = require('./Routes/productRoutes'); // <-- ADD/UNCOMMENT
app.use('/api/products', productRoutes);             // <-- ADD/UNCOMMENT
const cartRoutes = require('./Routes/cartRoutes'); // <-- NEW
app.use('/api/cart', cartRoutes);
// const cartRoutes = require('./routes/cartRoutes');
// app.use('/api/cart', cartRoutes);

// 7. START THE SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server listening at http://localhost:${PORT}`);
});