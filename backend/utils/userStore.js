const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const TOKEN_SECRET = process.env.JWT_SECRET || 'freshharvest-dev-secret';
const ADMIN_EMAIL = 'admin@freshharvest.com';
const ADMIN_PASSWORD = 'admin123';

const dataFile = path.join(__dirname, '..', 'data', 'users.json');

function mongoReady() {
  return mongoose.connection.readyState === 1;
}

function readFileUsers() {
  if (!fs.existsSync(dataFile)) return [];
  const raw = fs.readFileSync(dataFile, 'utf8').trim();
  if (!raw) return [];
  return JSON.parse(raw);
}

function writeFileUsers(users) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(users, null, 2));
}

function publicUser(user) {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    role: user.role || 'user',
    createdAt: user.createdAt || null,
  };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    TOKEN_SECRET,
    { expiresIn: '7d' }
  );
}

function withToken(user) {
  const profile = publicUser(user);
  return { ...profile, accessToken: signToken(profile) };
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

async function registerUser({ name, email, password }) {
  const trimmedName = String(name || '').trim();
  const normalizedEmail = normalizeEmail(email);

  if (!trimmedName || !normalizedEmail || !password) {
    throw httpError(400, 'Name, email, and password are required');
  }
  if (String(password).length < 6) {
    throw httpError(400, 'Password must be at least 6 characters');
  }

  const hashedPassword = await bcrypt.hash(String(password), 10);

  if (mongoReady()) {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw httpError(409, 'An account with this email already exists');
    }
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    return publicUser(user);
  }

  const users = readFileUsers();
  if (users.some((user) => user.email === normalizedEmail)) {
    throw httpError(409, 'An account with this email already exists');
  }

  const user = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    name: trimmedName,
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user',
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeFileUsers(users);
  return publicUser(user);
}

async function loginUser({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !password) {
    throw httpError(400, 'Email and password are required');
  }

  if (mongoReady()) {
    const user = await User.findOne({ email: normalizedEmail });
    const matches = user && (await bcrypt.compare(String(password), user.password));
    if (!matches) {
      throw httpError(401, 'Invalid email or password');
    }
    return withToken(user);
  }

  const user = readFileUsers().find((entry) => entry.email === normalizedEmail);
  const matches = user && (await bcrypt.compare(String(password), user.password));
  if (!matches) {
    throw httpError(401, 'Invalid email or password');
  }
  return withToken(user);
}

async function findUserById(id) {
  const key = String(id || '');
  if (!key) return null;
  if (mongoReady()) {
    if (!mongoose.Types.ObjectId.isValid(key)) return null;
    return User.findById(key);
  }
  return readFileUsers().find((user) => user.id === key) || null;
}

async function countAdmins() {
  if (mongoReady()) return User.countDocuments({ role: 'admin' });
  return readFileUsers().filter((user) => user.role === 'admin').length;
}

async function listUsers() {
  if (mongoReady()) {
    const users = await User.find().sort({ createdAt: -1 });
    return users.map(publicUser);
  }
  return readFileUsers()
    .map(publicUser)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

async function updateUser(id, changes = {}) {
  const role = changes.role;
  const name = changes.name != null ? String(changes.name).trim() : undefined;
  if (role && !['user', 'admin'].includes(role)) {
    throw httpError(400, 'Role must be customer or admin');
  }
  if (name !== undefined && !name) throw httpError(400, 'Name is required');

  const current = await findUserById(id);
  if (!current) throw httpError(404, 'Account not found');

  if (role && role !== 'admin' && (current.role || 'user') === 'admin') {
    if ((await countAdmins()) <= 1) throw httpError(400, 'Keep at least one admin account');
  }

  if (mongoReady()) {
    if (name) current.name = name;
    if (role) current.role = role;
    await current.save();
    return publicUser(current);
  }

  const users = readFileUsers().map((user) => {
    if (user.id !== String(id)) return user;
    return { ...user, name: name || user.name, role: role || user.role || 'user' };
  });
  writeFileUsers(users);
  return publicUser(users.find((user) => user.id === String(id)));
}

async function deleteUser(id, actorId) {
  if (String(id) === String(actorId)) {
    throw httpError(400, 'You cannot delete the account you are signed in with');
  }
  const current = await findUserById(id);
  if (!current) throw httpError(404, 'Account not found');
  if ((current.role || 'user') === 'admin' && (await countAdmins()) <= 1) {
    throw httpError(400, 'Keep at least one admin account');
  }

  if (mongoReady()) {
    await User.deleteOne({ _id: current._id });
    return;
  }
  writeFileUsers(readFileUsers().filter((user) => user.id !== String(id)));
}

async function ensureAdmin() {
  if (mongoReady()) {
    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (!existing) {
      await User.create({
        name: 'Store Admin',
        email: ADMIN_EMAIL,
        password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        role: 'admin',
      });
    } else if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return;
  }

  const users = readFileUsers();
  const existing = users.find((user) => user.email === ADMIN_EMAIL);
  if (!existing) {
    users.push({
      id: 'admin',
      name: 'Store Admin',
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    writeFileUsers(users);
  } else if (existing.role !== 'admin') {
    existing.role = 'admin';
    writeFileUsers(users);
  }
}

async function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    res.status(401).json({ message: 'Sign in as an admin' });
    return;
  }
  try {
    const payload = jwt.verify(token, TOKEN_SECRET);
    const user = await findUserById(payload.id);
    if (!user || (user.role || 'user') !== 'admin') {
      res.status(403).json({ message: 'Admin access required' });
      return;
    }
    req.admin = publicUser(user);
    next();
  } catch (error) {
    res.status(401).json({ message: 'Sign in as an admin' });
  }
}

module.exports = {
  registerUser,
  loginUser,
  listUsers,
  updateUser,
  deleteUser,
  ensureAdmin,
  requireAdmin,
};
