const express = require('express');
const { requireAdmin } = require('../utils/userStore');
const { getCatalog, initCatalog, updateCatalog } = require('../utils/store');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    res.json(getCatalog());
  } catch (error) {
    res.status(500).json({ message: 'Could not load the catalog' });
  }
});

router.post('/init', (req, res) => {
  try {
    res.status(201).json(initCatalog(req.body));
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not set up the catalog' });
  }
});

router.put('/', requireAdmin, (req, res) => {
  try {
    res.json(updateCatalog(req.body));
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not save the catalog' });
  }
});

module.exports = router;
