const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const countResult = await pool.query('SELECT COUNT(*) FROM destinations');
    const result = await pool.query('SELECT id, destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung FROM destinations');
    res.json({
      status: 'success',
      total_destination: parseInt(countResult.rows[0].count, 10),
      data: result.rows,
    });
  } catch (error) {
    console.error('Error fetching destinations:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM destinations WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Destination not found' });
    }
    res.json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error('Error fetching destination:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/search/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const result = await pool.query("SELECT * FROM destinations WHERE destination_name ILIKE $1", [`%${name}%`]);
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error searching destinations:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/top', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung FROM destinations ORDER BY jumlah_pengunjung DESC LIMIT 3');
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error fetching top destinations:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM comments WHERE destination_id = $1 ORDER BY created_at DESC', [id]);
    res.json({ status: 'success', data: result.rows });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/comment', async (req, res) => {
  try {
    const { user_id, destination_id, comment } = req.body;
    if (!user_id || !destination_id || !comment) {
      return res.status(400).json({ status: 'error', message: 'user_id, destination_id, and comment are required' });
    }
    const result = await pool.query('INSERT INTO comments (destination_id, user_id, comment) VALUES ($1, $2, $3) RETURNING id', [destination_id, user_id, comment]);
    res.status(201).json({ status: 'success', data: { id: result.rows[0].id, destination_id, user_id, comment } });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
