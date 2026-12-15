const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: String,
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true
    },
    customerName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    region: {
        type: String,
        required: true
    },
    deliveryMethod: {
        type: String,
        enum: ['pickup', 'door'],
        required: true
    },
    deliverySummary: {
        type: String,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ['mtn_momo', 'airtel_money', 'pay_on_delivery', 'card'],
        required: true
    },
    momoPhone: String,
    items: {
        type: [orderItemSchema],
        required: true
    },
    subtotal: {
        type: Number,
        required: true
    },
    deliveryFee: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);

