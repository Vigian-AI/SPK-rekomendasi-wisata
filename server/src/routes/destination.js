const express = require('express');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spk_kebumen',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL client error:', err.message);
});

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

module.exports = router;
