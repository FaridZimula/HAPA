const express = require('express');
const crypto = require('crypto');
const { queryOne, runSql } = require('../db');

const router = express.Router();

const LAPTERPAY_API_URL = (
  process.env.LAPTERPAY_API_URL || 'https://pay.laptertech.store/api/v1'
).replace(/\/$/, '');
const LAPTERPAY_SUBACCOUNT_ID = process.env.LAPTERPAY_SUBACCOUNT_ID || 'sub_46015c960d';

/**
 * Normalize Ugandan phone numbers to 2567XXXXXXXX format required by LapterPay
 * Examples: 0772123456 -> 256772123456, +256 752 123 456 -> 256752123456
 */
function normalizeUgandaPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('256') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `256${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith('7')) return `256${digits}`;
  return digits;
}

function mapPaymentMethodName(method) {
  if (method === 'airtel_money' || method === 'Airtel Money') return 'Airtel Money';
  return 'MTN Mobile Money';
}

// POST /api/payments/lapter/collect — Trigger live MTN/Airtel USSD Push routed to HAPA sub-account
router.post('/lapter/collect', async (req, res) => {
  try {
    const apiKey = process.env.LAPTERPAY_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        message: 'LAPTERPAY_API_KEY is not configured yet in server/.env or Coolify.',
      });
    }

    const { orderNumber, amount, phone, paymentMethod, description } = req.body;
    const customerIdentifier = normalizeUgandaPhone(phone);
    const numericAmount = Math.round(Number(amount) || 0);

    if (!customerIdentifier || customerIdentifier.length < 12) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Uganda MTN or Airtel phone number (e.g. 0772123456).',
      });
    }
    if (numericAmount < 500) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be at least UGX 500.',
      });
    }

    const payload = {
      amount: numericAmount,
      currency: 'UGX',
      payment_method: mapPaymentMethodName(paymentMethod),
      customer_identifier: customerIdentifier,
      description: description || `HAPA Order ${orderNumber || ''}`.trim(),
      sub_account_id: LAPTERPAY_SUBACCOUNT_ID,
    };

    const gatewayRes = await fetch(`${LAPTERPAY_API_URL}/payments/initialize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
    });

    const data = await gatewayRes.json().catch(() => ({}));

    if (!gatewayRes.ok) {
      return res.status(gatewayRes.status).json({
        success: false,
        message: data.message || data.error || 'Mobile Money prompt failed. Please try again.',
        gatewayResponse: data,
      });
    }

    const reference =
      data.reference ||
      data.transaction_id ||
      data.id ||
      data.data?.reference ||
      data.data?.id ||
      '';
    const rawStatus = String(data.status || data.data?.status || 'pending').toLowerCase();
    const isPaid = ['completed', 'success', 'successful', 'paid'].includes(rawStatus);

    if (orderNumber) {
      runSql(
        'UPDATE orders SET paymentReference = ?, paymentStatus = ? WHERE orderNumber = ?',
        [String(reference), isPaid ? 'paid' : 'unpaid', orderNumber]
      );
    }

    res.json({
      success: true,
      reference: String(reference),
      status: rawStatus,
      isPaid,
      phone: customerIdentifier,
      subAccountId: LAPTERPAY_SUBACCOUNT_ID,
      message:
        data.message ||
        `USSD PIN prompt sent to ${customerIdentifier}. Please enter your Mobile Money PIN on your phone.`,
      gatewayResponse: data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to connect to LapterPay gateway.',
    });
  }
});

// GET /api/payments/lapter/status/:reference — Verify payment status & mark order Paid automatically
router.get('/lapter/status/:reference', async (req, res) => {
  try {
    const apiKey = process.env.LAPTERPAY_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ success: false, message: 'LAPTERPAY_API_KEY not configured.' });
    }

    const { reference } = req.params;
    const gatewayRes = await fetch(
      `${LAPTERPAY_API_URL}/payments/${encodeURIComponent(reference)}`,
      {
        headers: {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await gatewayRes.json().catch(() => ({}));
    const rawStatus = String(data.status || data.data?.status || 'pending').toLowerCase();
    const isPaid = ['completed', 'success', 'successful', 'paid'].includes(rawStatus);

    if (isPaid) {
      const order = queryOne('SELECT * FROM orders WHERE paymentReference = ?', [reference]);
      if (order && order.paymentStatus !== 'paid') {
        runSql("UPDATE orders SET paymentStatus = 'paid' WHERE id = ?", [order.id]);
        runSql(
          'INSERT INTO notifications (title, message, type, read, createdAt) VALUES (?, ?, ?, 0, ?)',
          [
            `Payment Confirmed — ${order.orderNumber}`,
            `UGX ${Math.round(order.total).toLocaleString()} received via Mobile Money (Ref: ${reference}).`,
            'success',
            new Date().toISOString(),
          ]
        );
      }
    }

    res.json({
      success: gatewayRes.ok,
      reference,
      status: rawStatus,
      isPaid,
      gatewayResponse: data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/payments/lapter/webhook — Automatic real-time payment confirmation from LapterPay
router.post('/lapter/webhook', (req, res) => {
  try {
    const body = req.body || {};
    const reference =
      body.reference || body.transaction_id || body.data?.reference || body.data?.id || '';
    const rawStatus = String(body.status || body.data?.status || '').toLowerCase();

    if (reference && ['completed', 'success', 'successful', 'paid'].includes(rawStatus)) {
      const order = queryOne('SELECT * FROM orders WHERE paymentReference = ?', [String(reference)]);
      if (order && order.paymentStatus !== 'paid') {
        runSql("UPDATE orders SET paymentStatus = 'paid' WHERE id = ?", [order.id]);
        runSql(
          'INSERT INTO notifications (title, message, type, read, createdAt) VALUES (?, ?, ?, 0, ?)',
          [
            `Payment Received — ${order.orderNumber}`,
            `UGX ${Math.round(order.total).toLocaleString()} confirmed via LapterPay webhook (Ref: ${reference}).`,
            'success',
            new Date().toISOString(),
          ]
        );
      }
    }

    res.status(200).json({ received: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

