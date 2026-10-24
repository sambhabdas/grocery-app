const express = require('express');
const { registerUser, loginUser, listUsers, updateUser, deleteUser, requireAdmin } = require('../utils/userStore');

const router = express.Router();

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

router.get('/', requireAdmin, async (req, res) => {
  try {
    res.json(await listUsers());
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not load accounts' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const user = await updateUser(req.params.id, req.body);
    res.json(user);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not update the account' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await deleteUser(req.params.id, req.admin.id);
    res.json({ ok: true });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Could not delete the account' });
  }
});

module.exports = router;
