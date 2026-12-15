const express = require('express');
const { queryAll, queryOne, runSql } = require('../db');
const { auth, admin } = require('../middleware/auth');

const router = express.Router();
const ALLOWED_CATEGORIES = ['Electronics', 'Fashion', 'Computing'];

function formatProduct(row) {
  return {
    ...row,
    _id: String(row.id),
    isFeatured: Boolean(row.isFeatured),
  };
}

// Get all products (Public)
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM products ORDER BY datetime(createdAt) DESC');
    res.json(rows.map(formatProduct));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add Product (Admin)
router.post('/', auth, admin, (req, res) => {
  try {
    const { name, price, originalPrice = null, image, description = '', category, stock = 10, isFeatured = false } = req.body;

    if (!name || price === undefined || !image || !category) {
      return res.status(400).json({ message: 'name, price, image, and category are required' });
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}` });
    }

    const now = new Date().toISOString();
    const { lastInsertId } = runSql(
      `INSERT INTO products (name, price, originalPrice, image, description, category, stock, isFeatured, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), Number(price), originalPrice ? Number(originalPrice) : null, image, description, category, Number(stock) || 0, isFeatured ? 1 : 0, now, now]
    );

    const created = queryOne('SELECT * FROM products WHERE id = ?', [lastInsertId]);
    res.status(201).json(formatProduct(created));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update Product (Admin)
router.put('/:id', auth, admin, (req, res) => {
  try {
    const existing = queryOne('SELECT * FROM products WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ message: 'Product not found' });

    const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    const price = req.body.price !== undefined ? Number(req.body.price) : existing.price;
    const originalPrice = req.body.originalPrice !== undefined ? Number(req.body.originalPrice) : existing.originalPrice;
    const image = req.body.image !== undefined ? req.body.image : existing.image;
    const description = req.body.description !== undefined ? req.body.description : existing.description;
    const category = req.body.category !== undefined ? req.body.category : existing.category;
    const stock = req.body.stock !== undefined ? Number(req.body.stock) : existing.stock;
    const isFeatured = req.body.isFeatured !== undefined ? (req.body.isFeatured ? 1 : 0) : existing.isFeatured;

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}` });
    }

    const updatedAt = new Date().toISOString();
    runSql(
      `UPDATE products
       SET name = ?, price = ?, originalPrice = ?, image = ?, description = ?, category = ?, stock = ?, isFeatured = ?, updatedAt = ?
       WHERE id = ?`,
      [name, price, originalPrice, image, description, category, stock, isFeatured, updatedAt, existing.id]
    );

    const updated = queryOne('SELECT * FROM products WHERE id = ?', [existing.id]);
    res.json(formatProduct(updated));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete Product (Admin)
router.delete('/:id', auth, admin, (req, res) => {
  try {
    const existing = queryOne('SELECT id FROM products WHERE id = ?', [Number(req.params.id)]);
    if (!existing) return res.status(404).json({ message: 'Product not found' });

    runSql('DELETE FROM products WHERE id = ?', [existing.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
