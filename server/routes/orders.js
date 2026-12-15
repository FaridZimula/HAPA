const express = require('express');
const { queryAll, queryOne, runSql } = require('../db');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();
const ALLOWED_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function formatOrder(row) {
  return {
    ...row,
    _id: String(row.id),
    items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
  };
}

// Place a new order (Public)
router.post('/', (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      region,
      deliveryMethod,
      deliverySummary,
      paymentMethod,
      momoPhone = '',
      items,
      subtotal,
      deliveryFee = 0,
      total,
    } = req.body;

    if (!customerName || !email || !phone || !region || !deliveryMethod || !paymentMethod || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Missing required order fields' });
    }

    const orderNumber = req.body.orderNumber || `HP-UG-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();

    const { lastInsertId } = runSql(
      `INSERT INTO orders (
        orderNumber, customerName, email, phone, region,
        deliveryMethod, deliverySummary, paymentMethod, momoPhone,
        items, subtotal, deliveryFee, total, status, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        orderNumber,
        customerName.trim(),
        email.trim(),
        phone.trim(),
        region,
        deliveryMethod,
        deliverySummary || region,
        paymentMethod,
        momoPhone || '',
        JSON.stringify(items),
        Number(subtotal) || 0,
        Number(deliveryFee) || 0,
        Number(total) || 0,
        createdAt,
      ]
    );

    // Automatically log an admin notification
    runSql(
      'INSERT INTO notifications (title, message, type, read, createdAt) VALUES (?, ?, ?, 0, ?)',
      [
        `New Order ${orderNumber}`,
        `${customerName} (${region}) placed an order worth UGX ${Math.round(Number(total) || 0).toLocaleString()}.`,
        'success',
        createdAt,
      ]
    );

    const created = queryOne('SELECT * FROM orders WHERE id = ?', [lastInsertId]);
    res.status(201).json(formatOrder(created));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Track an order by orderNumber (Public)
router.get('/track/:orderNumber', (req, res) => {
  try {
    const row = queryOne('SELECT * FROM orders WHERE orderNumber = ?', [req.params.orderNumber]);
    if (!row) return res.status(404).json({ message: 'Order not found' });
    res.json(formatOrder(row));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all orders (Admin)
router.get('/', auth, admin, (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM orders ORDER BY datetime(createdAt) DESC');
    res.json(rows.map(formatOrder));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (Admin)
router.put('/:id/status', auth, admin, (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` });
    }
    const existing = queryOne('SELECT id FROM orders WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    runSql('UPDATE orders SET status = ? WHERE id = ?', [status, existing.id]);
    const updated = queryOne('SELECT * FROM orders WHERE id = ?', [existing.id]);
    res.json(formatOrder(updated));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
