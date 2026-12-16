const express = require('express');
const { queryAll, queryOne, runSql } = require('../db');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();
const ALLOWED_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const ALLOWED_PAYMENT_STATUSES = ['paid', 'unpaid'];
const ADMIN_WHATSAPP_NUMBER = process.env.ADMIN_WHATSAPP_NUMBER || '256765458906';

function formatOrder(row) {
  return {
    ...row,
    _id: String(row.id),
    paymentStatus: row.paymentStatus || 'unpaid',
    items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
  };
}

// Optional server-side WhatsApp alert hook (CallMeBot or custom webhook) if env vars are set on Coolify
async function sendOptionalWhatsAppWebhook(order) {
  const alertText = [
    `🔔 NEW HAPA ORDER: ${order.orderNumber}`,
    `Customer: ${order.customerName} (${order.phone})`,
    `Delivery: ${order.deliverySummary}`,
    `Payment: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus.toUpperCase()})`,
    `Total: UGX ${Math.round(order.total).toLocaleString()}`,
  ].join('\n');

  try {
    if (process.env.CALLMEBOT_APIKEY) {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${ADMIN_WHATSAPP_NUMBER}&text=${encodeURIComponent(
        alertText
      )}&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}`;
      await fetch(url);
    } else if (process.env.WHATSAPP_WEBHOOK_URL) {
      await fetch(process.env.WHATSAPP_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: `+${ADMIN_WHATSAPP_NUMBER}`, text: alertText, order }),
      });
    }
  } catch (err) {
    console.warn('WhatsApp webhook alert skipped:', err.message);
  }
}

// Place a new order (Public)
router.post('/', async (req, res) => {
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

    if (
      !customerName ||
      !email ||
      !phone ||
      !region ||
      !deliveryMethod ||
      !paymentMethod ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({ message: 'Missing required order fields' });
    }

    const orderNumber =
      req.body.orderNumber || `HP-UG-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();

    // Digital / prepaid methods default to 'paid'; Cash on Delivery defaults to 'unpaid' until collected
    const paymentStatus =
      req.body.paymentStatus && ALLOWED_PAYMENT_STATUSES.includes(req.body.paymentStatus)
        ? req.body.paymentStatus
        : paymentMethod === 'pay_on_delivery'
        ? 'unpaid'
        : 'paid';

    const { lastInsertId } = runSql(
      `INSERT INTO orders (
        orderNumber, customerName, email, phone, region,
        deliveryMethod, deliverySummary, paymentMethod, paymentStatus, momoPhone,
        items, subtotal, deliveryFee, total, status, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        orderNumber,
        customerName.trim(),
        email.trim(),
        phone.trim(),
        region,
        deliveryMethod,
        deliverySummary || region,
        paymentMethod,
        paymentStatus,
        momoPhone || '',
        JSON.stringify(items),
        Number(subtotal) || 0,
        Number(deliveryFee) || 0,
        Number(total) || 0,
        createdAt,
      ]
    );

    // Automatically log an admin order alert notification
    runSql(
      'INSERT INTO notifications (title, message, type, read, createdAt) VALUES (?, ?, ?, 0, ?)',
      [
        `New Order ${orderNumber} (${paymentStatus === 'paid' ? 'PAID' : 'Pay on Delivery'})`,
        `${customerName} (${phone}) — ${deliverySummary || region} — UGX ${Math.round(
          Number(total) || 0
        ).toLocaleString()}.`,
        paymentStatus === 'paid' ? 'success' : 'info',
        createdAt,
      ]
    );

    const created = formatOrder(queryOne('SELECT * FROM orders WHERE id = ?', [lastInsertId]));
    sendOptionalWhatsAppWebhook(created);

    res.status(201).json(created);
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

// Update payment status (Admin - mark Paid / Unpaid)
router.put('/:id/payment', auth, admin, (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
      return res.status(400).json({ message: 'paymentStatus must be paid or unpaid' });
    }
    const existing = queryOne('SELECT id FROM orders WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    runSql('UPDATE orders SET paymentStatus = ? WHERE id = ?', [paymentStatus, existing.id]);
    const updated = queryOne('SELECT * FROM orders WHERE id = ?', [existing.id]);
    res.json(formatOrder(updated));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
