require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb, DB_PATH } = require('./db');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const notificationRoutes = require('./routes/notifications');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const paymentRoutes = require('./routes/payments');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Health check for Coolify
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: 'sqlite',
    storage: DB_PATH,
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

const PORT = process.env.PORT || 5000;

initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`HAPA API (SQLite) running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize SQLite database:', err);
    process.exit(1);
  });
