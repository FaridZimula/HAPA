const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'hapa-uganda-dev-secret-change-in-coolify';

const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Please authenticate.' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne('SELECT id, email, name, role, createdAt FROM users WHERE id = ?', [
      decoded.id,
    ]);

    if (!user) return res.status(401).json({ error: 'Please authenticate.' });

    req.token = token;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Admins only.' });
  }
};

module.exports = { auth, admin, JWT_SECRET };
