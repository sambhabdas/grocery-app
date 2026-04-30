const express = require('express');
const router = express.Router();

// Placeholder for product model
// const Product = require('../models/Product');

// Get all products
router.get('/', (req, res) => {
  res.json({ message: 'Get all products' });
});

// Get product by ID
router.get('/:id', (req, res) => {
  res.json({ message: `Get product with ID: ${req.params.id}` });
});

// Create a new product
router.post('/', (req, res) => {
  res.json({ message: 'Create a new product', data: req.body });
});

// Update a product
router.put('/:id', (req, res) => {
  res.json({ message: `Update product with ID: ${req.params.id}`, data: req.body });
});

// Delete a product
router.delete('/:id', (req, res) => {
  res.json({ message: `Delete product with ID: ${req.params.id}` });
});

module.exports = router; 