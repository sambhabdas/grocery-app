const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../utils/userStore');

router.post('/login', async (req, res) => {
  try {
    const user = await loginUser(req.body);
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Login failed' });
  }
});

router.post('/', async (req, res) => {
  try {
    const user = await registerUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not create account' });
  }
});

router.get('/', (req, res) => {
  res.json({ message: 'Get all users' });
});

router.get('/:id', (req, res) => {
  res.json({ message: `Get user with ID: ${req.params.id}` });
});

router.put('/:id', (req, res) => {
  res.json({ message: `Update user with ID: ${req.params.id}`, data: req.body });
});

router.delete('/:id', (req, res) => {
  res.json({ message: `Delete user with ID: ${req.params.id}` });
});

module.exports = router;
