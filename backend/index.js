const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection. Without MONGODB_URI, accounts are stored in backend/data/users.json.
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));
} else {
  console.log('MONGODB_URI not set. Accounts are stored locally.');
}

// Routes
app.get('/', (req, res) => {
  res.send('FreshHarvest Market API is running');
});

// Product Routes
app.use('/api/products', require('./routes/products'));

// User Routes
app.use('/api/users', require('./routes/users'));

// Order Routes
app.use('/api/orders', require('./routes/orders'));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 