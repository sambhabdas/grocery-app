const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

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
  };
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
    return publicUser(user);
  }

  const user = readFileUsers().find((entry) => entry.email === normalizedEmail);
  const matches = user && (await bcrypt.compare(String(password), user.password));
  if (!matches) {
    throw httpError(401, 'Invalid email or password');
  }
  return publicUser(user);
}

module.exports = { registerUser, loginUser };
