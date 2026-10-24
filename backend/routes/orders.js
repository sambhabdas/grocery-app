const express = require('express');
const { requireAdmin } = require('../utils/userStore');
const { createOrder, listOrders, listOrdersByEmail, updateOrderStatus } = require('../utils/store');

const router = express.Router();

router.get('/', (req, res) => {
  if (req.query.email) {
    try {
      return res.json(listOrdersByEmail(req.query.email));
    } catch (error) {
      return res.status(500).json({ message: 'Could not load orders' });
    }
  }
  return requireAdmin(req, res, () => {
    try {
      res.json(listOrders());
    } catch (error) {
      res.status(500).json({ message: 'Could not load orders' });
    }
  });
});

router.post('/', (req, res) => {
  try {
    const order = createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not place the order' });
  }
});

router.patch('/:id', requireAdmin, (req, res) => {
  try {
    const order = updateOrderStatus(req.params.id, req.body.status);
    res.json(order);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not update the order' });
  }
});

module.exports = router;
