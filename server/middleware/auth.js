const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'hapa-uganda-dev-secret-change-in-coolify';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'faridzimula602@gmail.com').toLowerCase();

const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Please authenticate.' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne(
      'SELECT id, email, name, role, googleId, createdAt FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!user) return res.status(401).json({ error: 'Please authenticate.' });

    req.token = token;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

const admin = (req, res, next) => {
  const email = (req.user?.email || '').toLowerCase();
  const isOwnerGoogleAdmin =
    req.user &&
    req.user.role === 'admin' &&
    email === ADMIN_EMAIL &&
    Boolean(req.user.googleId);

  if (isOwnerGoogleAdmin) {
    next();
  } else {
    res.status(403).json({
      error: `Access denied. Only the Google account ${ADMIN_EMAIL} can access Admin.`,
    });
  }
};

module.exports = { auth, admin, JWT_SECRET, ADMIN_EMAIL };
