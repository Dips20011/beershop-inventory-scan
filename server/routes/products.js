const express = require('express');
const router = express.Router();
const pool = require('../db').default;


// Get all products (with search)
router.get('/', async (req, res) => {
  try {
    const q = req.query.q || '';
    const sql = `SELECT * FROM products WHERE name LIKE ? OR brand LIKE ? OR barcode LIKE ? ORDER BY id DESC`;
    const [rows] = await pool.execute(sql, [`%${q}%`, `%${q}%`, `%${q}%`]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Get product by barcode
router.get('/barcode/:code', async (req, res) => {
  try {
    const code = req.params.code;
    const [rows] = await pool.execute('SELECT * FROM products WHERE barcode = ? LIMIT 1', [code]);
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Create product
router.post('/', async (req, res) => {
  try {
    const { name, brand, barcode, price, quantity, description } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO products (name, brand, barcode, price, quantity, description) VALUES (?, ?, ?, ?, ?, ?)`,
      [name, brand, barcode, price || 0, quantity || 0, description || null]
    );
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error', details: err.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand, barcode, price, quantity, description } = req.body;
    await pool.execute(
      `UPDATE products SET name=?, brand=?, barcode=?, price=?, quantity=?, description=? WHERE id=?`,
      [name, brand, barcode, price || 0, quantity || 0, description || null, id]
    );
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// Adjust quantity (for scanning actions)
router.post('/adjust/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { delta } = req.body; // delta: +1, -1, or any integer
    await pool.execute('UPDATE products SET quantity = GREATEST(0, quantity + ?) WHERE id = ?', [delta, id]);
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

module.exports = router;
