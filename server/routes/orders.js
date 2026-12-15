const express = require('express');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();

// Place a new order (Public - guests & signed-in shoppers)
router.post('/', async (req, res) => {
    try {
        const orderNumber = req.body.orderNumber || `HP-UG-${Math.floor(100000 + Math.random() * 900000)}`;
        const order = new Order({
            ...req.body,
            orderNumber
        });
        await order.save();

        // Create an admin notification automatically
        try {
            await Notification.create({
                title: `New Order ${order.orderNumber}`,
                message: `${order.customerName} (${order.region}) placed an order worth UGX ${Math.round(order.total).toLocaleString()}.`,
                type: 'success'
            });
        } catch (notifErr) {
            console.error('Notification creation warning:', notifErr.message);
        }

        res.status(201).json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Track an order by orderNumber (Public)
router.get('/track/:orderNumber', async (req, res) => {
    try {
        const order = await Order.findOne({ orderNumber: req.params.orderNumber });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all orders (Admin)
router.get('/', auth, admin, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update order status (Admin)
router.put('/:id/status', auth, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;

