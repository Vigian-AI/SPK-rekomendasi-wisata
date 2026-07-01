const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// Get all destinations (Admin)
router.get('/destinations', async (req, res) => {
  try {
    const [destinations] = await pool.query(
      'SELECT * FROM destinations ORDER BY jumlah_pengunjung DESC'
    );
    res.json({ status: 'success', data: destinations });
  } catch (error) {
    console.error('Error fetching destinations:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Add destination (Admin)
router.post('/destinations', async (req, res) => {
  try {
    const { destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung } = req.body;

    const [result] = await pool.query(
      'INSERT INTO destinations (destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung]
    );

    res.status(201).json({
      status: 'success',
      message: 'Destination added successfully',
      id: result.insertId
    });
  } catch (error) {
    console.error('Error adding destination:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Update destination (Admin)
router.put('/destinations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung } = req.body;

    await pool.query(
      'UPDATE destinations SET destination_name = ?, description = ?, longlat = ?, image = ?, category = ?, rating = ?, harga_tiket = ?, jumlah_pengunjung = ? WHERE id = ?',
      [destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung, id]
    );

    res.json({
      status: 'success',
      message: 'Destination updated successfully'
    });
  } catch (error) {
    console.error('Error updating destination:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Delete destination (Admin)
router.delete('/destinations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM destinations WHERE id = ?', [id]);
    res.json({
      status: 'success',
      message: 'Destination deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting destination:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Add destination category
router.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT DISTINCT category FROM destinations WHERE category IS NOT NULL ORDER BY category'
    );
    res.json({
      status: 'success',
      data: categories.map(c => c.category)
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
