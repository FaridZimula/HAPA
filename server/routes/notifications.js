const express = require('express');
const { queryAll, queryOne, runSql } = require('../db');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();

function formatNotification(row) {
  return {
    ...row,
    _id: String(row.id),
    read: Boolean(row.read),
  };
}

// Get all notifications (Admin)
router.get('/', auth, admin, (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM notifications ORDER BY datetime(createdAt) DESC');
    res.json(rows.map(formatNotification));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark all as read (Admin)
router.put('/read-all', auth, admin, (req, res) => {
  try {
    runSql('UPDATE notifications SET read = 1 WHERE read = 0');
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark single as read (Admin)
router.put('/:id/read', auth, admin, (req, res) => {
  try {
    const existing = queryOne('SELECT id FROM notifications WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ message: 'Notification not found' });

    runSql('UPDATE notifications SET read = 1 WHERE id = ?', [existing.id]);
    const updated = queryOne('SELECT * FROM notifications WHERE id = ?', [existing.id]);
    res.json(formatNotification(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create notification (Admin)
router.post('/', auth, admin, (req, res) => {
  try {
    const { title, message, type = 'info' } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'title and message are required' });
    }
    const createdAt = new Date().toISOString();
    const { lastInsertId } = runSql(
      'INSERT INTO notifications (title, message, type, read, createdAt) VALUES (?, ?, ?, 0, ?)',
      [title, message, type, createdAt]
    );
    const created = queryOne('SELECT * FROM notifications WHERE id = ?', [lastInsertId]);
    res.status(201).json(formatNotification(created));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
