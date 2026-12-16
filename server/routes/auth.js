const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { queryOne, runSql } = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const name = (req.body.name || '').trim();
    const phone = (req.body.phone || '').trim();
    const region = (req.body.region || '').trim();

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existing = queryOne('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // First registered user automatically becomes admin so store owner can access Admin Dashboard
    const countRow = queryOne('SELECT COUNT(*) AS count FROM users');
    const role = countRow && countRow.count === 0 ? 'admin' : 'user';

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    const displayName = name || email.split('@')[0];

    const { lastInsertId } = runSql(
      'INSERT INTO users (email, password, name, phone, region, role, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [email, hashedPassword, displayName, phone, region, role, createdAt]
    );

    const token = jwt.sign({ id: lastInsertId }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      token,
      user: {
        id: String(lastInsertId),
        email,
        name: displayName,
        username: displayName,
        phone,
        region,
        role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: String(user.id),
        email: user.email,
        name: user.name,
        username: user.name || user.email.split('@')[0],
        phone: user.phone || '',
        region: user.region || '',
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
