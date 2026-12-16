const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { queryOne, runSql } = require('../db');
const { JWT_SECRET } = require('../middleware/auth');
const { sendAuthEmail } = require('../utils/mailer');

const router = express.Router();

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  '1022074214483-ejktug30l4p1res6tp3000dsno2e6cdj.apps.googleusercontent.com';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'faridzimula602@gmail.com').toLowerCase();

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function formatUser(user) {
  return {
    id: String(user.id),
    email: user.email,
    name: user.name,
    username: user.name || user.email.split('@')[0],
    phone: user.phone || '',
    region: user.region || '',
    role: user.role,
    emailVerified: Boolean(user.emailVerified),
    avatar: user.avatar || '',
  };
}

// Register with Email + 6-digit Email Verification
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
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const countRow = queryOne('SELECT COUNT(*) AS count FROM users');
    const isFirstOrOwner = (countRow && countRow.count === 0) || email === ADMIN_EMAIL;
    const role = isFirstOrOwner ? 'admin' : 'user';

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    const displayName = name || email.split('@')[0];
    const verificationCode = generateCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const { lastInsertId } = runSql(
      `INSERT INTO users (
        email, password, name, phone, region, role,
        emailVerified, verificationCode, verificationExpires, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [email, hashedPassword, displayName, phone, region, role, verificationCode, verificationExpires, createdAt]
    );

    const mailResult = await sendAuthEmail({
      to: email,
      subject: 'Verify your HAPA Uganda account',
      heading: `Welcome to HAPA, ${displayName}!`,
      bodyText: 'Enter the 6-digit code below to verify your email address and secure your account:',
      code: verificationCode,
    });

    const user = queryOne('SELECT * FROM users WHERE id = ?', [lastInsertId]);
    const token = jwt.sign({ id: lastInsertId }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: formatUser(user),
      emailSent: mailResult.sent,
      ...(mailResult.demoCode ? { demoCode: mailResult.demoCode } : {}),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify Email with 6-digit code
router.post('/verify-email', (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const code = String(req.body.code || '').trim();

    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (user.emailVerified) {
      return res.json({ message: 'Email is already verified', user: formatUser(user) });
    }
    if (!user.verificationCode || user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }
    if (user.verificationExpires && new Date(user.verificationExpires) < new Date()) {
      return res.status(400).json({ message: 'Verification code expired. Please request a new one.' });
    }

    runSql(
      "UPDATE users SET emailVerified = 1, verificationCode = '', verificationExpires = '' WHERE id = ?",
      [user.id]
    );

    const updated = queryOne('SELECT * FROM users WHERE id = ?', [user.id]);
    res.json({ message: 'Email verified successfully!', user: formatUser(updated) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Resend Verification Code
router.post('/resend-verification', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(404).json({ message: 'Account not found' });

    const verificationCode = generateCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    runSql('UPDATE users SET verificationCode = ?, verificationExpires = ? WHERE id = ?', [
      verificationCode,
      verificationExpires,
      user.id,
    ]);

    const mailResult = await sendAuthEmail({
      to: email,
      subject: 'Your new HAPA verification code',
      heading: 'Verify your email address',
      bodyText: 'Use this new 6-digit code to verify your HAPA Uganda account:',
      code: verificationCode,
    });

    res.json({
      message: 'Verification code sent',
      emailSent: mailResult.sent,
      ...(mailResult.demoCode ? { demoCode: mailResult.demoCode } : {}),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login with Email & Password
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
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Sign In / Sign Up with Google (verifies Google Identity Services ID token)
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Google credential token is required' });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json();

    if (!verifyRes.ok || !payload.email) {
      return res.status(401).json({ message: 'Invalid Google sign-in token' });
    }

    if (GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: 'Google Client ID mismatch' });
    }

    const email = String(payload.email).toLowerCase();
    const name = payload.name || email.split('@')[0];
    const googleId = payload.sub || '';
    const avatar = payload.picture || '';

    let user = queryOne('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      const countRow = queryOne('SELECT COUNT(*) AS count FROM users');
      const isFirstOrOwner = (countRow && countRow.count === 0) || email === ADMIN_EMAIL;
      const role = isFirstOrOwner ? 'admin' : 'user';
      const randomPass = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      const createdAt = new Date().toISOString();

      const { lastInsertId } = runSql(
        `INSERT INTO users (
          email, password, name, phone, region, role,
          emailVerified, googleId, avatar, createdAt
        ) VALUES (?, ?, ?, '', '', ?, 1, ?, ?, ?)`,
        [email, randomPass, name, role, googleId, avatar, createdAt]
      );
      user = queryOne('SELECT * FROM users WHERE id = ?', [lastInsertId]);
    } else {
      // Mark email verified and update googleId/avatar if needed
      const role = email === ADMIN_EMAIL ? 'admin' : user.role;
      runSql(
        'UPDATE users SET emailVerified = 1, googleId = ?, avatar = ?, role = ? WHERE id = ?',
        [googleId || user.googleId, avatar || user.avatar, role, user.id]
      );
      user = queryOne('SELECT * FROM users WHERE id = ?', [user.id]);
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Google sign-in failed' });
  }
});

// Forgot Password — sends 6-digit reset code to user's email
router.post('/forgot-password', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address' });
    }

    const resetCode = generateCode();
    const resetExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    runSql('UPDATE users SET resetCode = ?, resetExpires = ? WHERE id = ?', [
      resetCode,
      resetExpires,
      user.id,
    ]);

    const mailResult = await sendAuthEmail({
      to: email,
      subject: 'Reset your HAPA Uganda password',
      heading: 'Password Reset Request',
      bodyText: 'Enter this 6-digit code on the HAPA Reset Password page to choose a new password:',
      code: resetCode,
    });

    res.json({
      message: 'Password reset code sent to your email',
      emailSent: mailResult.sent,
      ...(mailResult.demoCode ? { demoCode: mailResult.demoCode } : {}),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reset Password — verifies 6-digit code and saves new password
router.post('/reset-password', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const code = String(req.body.code || '').trim();
    const newPassword = req.body.newPassword || '';

    if (!email || !code || newPassword.length < 6) {
      return res.status(400).json({
        message: 'Email, 6-digit code, and a new password (min 6 characters) are required',
      });
    }

    const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (!user.resetCode || user.resetCode !== code) {
      return res.status(400).json({ message: 'Invalid reset code' });
    }
    if (user.resetExpires && new Date(user.resetExpires) < new Date()) {
      return res.status(400).json({ message: 'Reset code expired. Please request a new one.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    runSql(
      "UPDATE users SET password = ?, emailVerified = 1, resetCode = '', resetExpires = '' WHERE id = ?",
      [hashedPassword, user.id]
    );

    res.json({ message: 'Password updated successfully! You can now sign in.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
