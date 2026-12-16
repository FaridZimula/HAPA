const express = require('express');
const { queryAll, queryOne } = require('../db');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();

// Comprehensive Business Operations & Financial Overview (Admin)
router.get('/overview', auth, admin, (req, res) => {
  try {
    const orders = queryAll('SELECT * FROM orders ORDER BY datetime(createdAt) DESC');
    const usersCountRow = queryOne('SELECT COUNT(*) AS count FROM users');
    const unreadNotifRow = queryOne('SELECT COUNT(*) AS count FROM notifications WHERE read = 0');
    const productsCountRow = queryOne('SELECT COUNT(*) AS count FROM products');

    let totalPaidRevenue = 0;
    let pendingRevenue = 0;
    let grossRevenue = 0;
    let totalDeliveryFees = 0;

    let pendingOrders = 0;
    let workedOnOrders = 0;
    let deliveredOrders = 0;
    let cancelledOrders = 0;
    let paidOrdersCount = 0;
    let unpaidOrdersCount = 0;

    const paymentMethodMap = {
      mtn_momo: { label: 'MTN Mobile Money', count: 0, total: 0, paidTotal: 0 },
      airtel_money: { label: 'Airtel Money', count: 0, total: 0, paidTotal: 0 },
      pay_on_delivery: { label: 'Pay on Delivery', count: 0, total: 0, paidTotal: 0 },
      card: { label: 'Visa / Mastercard', count: 0, total: 0, paidTotal: 0 },
    };

    const regionMap = {};

    for (const o of orders) {
      const amt = Number(o.total) || 0;
      const fee = Number(o.deliveryFee) || 0;
      const isCancelled = o.status === 'cancelled';
      const isPaid = o.paymentStatus === 'paid';

      if (!isCancelled) {
        grossRevenue += amt;
        totalDeliveryFees += fee;
        if (isPaid) {
          totalPaidRevenue += amt;
          paidOrdersCount++;
        } else {
          pendingRevenue += amt;
          unpaidOrdersCount++;
        }
      }

      if (o.status === 'pending') pendingOrders++;
      if (['confirmed', 'shipped', 'delivered'].includes(o.status)) workedOnOrders++;
      if (o.status === 'delivered') deliveredOrders++;
      if (isCancelled) cancelledOrders++;

      if (paymentMethodMap[o.paymentMethod] && !isCancelled) {
        paymentMethodMap[o.paymentMethod].count += 1;
        paymentMethodMap[o.paymentMethod].total += amt;
        if (isPaid) paymentMethodMap[o.paymentMethod].paidTotal += amt;
      }

      const reg = o.region || 'Other';
      if (!regionMap[reg]) {
        regionMap[reg] = { region: reg, count: 0, total: 0 };
      }
      regionMap[reg].count += 1;
      regionMap[reg].total += amt;
    }

    res.json({
      totalOrders: orders.length,
      pendingOrders,
      workedOnOrders,
      deliveredOrders,
      cancelledOrders,
      paidOrdersCount,
      unpaidOrdersCount,
      totalPaidRevenue,
      pendingRevenue,
      grossRevenue,
      totalDeliveryFees,
      totalUsers: usersCountRow ? usersCountRow.count : 0,
      totalProducts: productsCountRow ? productsCountRow.count : 0,
      unreadNotifications: unreadNotifRow ? unreadNotifRow.count : 0,
      revenueByPaymentMethod: Object.entries(paymentMethodMap).map(([key, val]) => ({
        method: key,
        ...val,
      })),
      ordersByRegion: Object.values(regionMap).sort((a, b) => b.count - a.count),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Registered Users Directory with Sign-up Details & Order Activity (Admin)
router.get('/users', auth, admin, (req, res) => {
  try {
    const users = queryAll(
      'SELECT id, email, name, phone, region, role, createdAt FROM users ORDER BY datetime(createdAt) DESC'
    );
    const orders = queryAll('SELECT email, total, status FROM orders');

    const statsByEmail = {};
    for (const o of orders) {
      const key = (o.email || '').toLowerCase();
      if (!statsByEmail[key]) statsByEmail[key] = { orderCount: 0, totalSpent: 0 };
      statsByEmail[key].orderCount += 1;
      if (o.status !== 'cancelled') {
        statsByEmail[key].totalSpent += Number(o.total) || 0;
      }
    }

    res.json(
      users.map((u) => {
        const stats = statsByEmail[(u.email || '').toLowerCase()] || { orderCount: 0, totalSpent: 0 };
        return {
          ...u,
          _id: String(u.id),
          orderCount: stats.orderCount,
          totalSpent: stats.totalSpent,
        };
      })
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

