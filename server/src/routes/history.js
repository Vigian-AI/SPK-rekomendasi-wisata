const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// Get user search history
router.get('/history', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const [history] = await pool.query(`
      SELECT h.*, d.destination_name, d.image 
      FROM search_history h
      LEFT JOIN destinations d ON h.destination_id = d.id
      WHERE h.user_id = ?
      ORDER BY h.created_at DESC
      LIMIT 20
    `, [userId]);

    res.json({ status: 'success', data: history });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Add search history
router.post('/history', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { query, destinationId } = req.body;

    if (!userId || !query) {
      return res.status(400).json({ status: 'error', message: 'User and query are required' });
    }

    await pool.query(
      'INSERT INTO search_history (user_id, query, destination_id) VALUES (?, ?, ?)',
      [userId, query, destinationId || null]
    );

    res.json({ status: 'success', message: 'Search logged' });
  } catch (error) {
    console.error('Error adding history:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Clear history
router.delete('/history', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    await pool.query('DELETE FROM search_history WHERE user_id = ?', [userId]);
    res.json({ status: 'success', message: 'History cleared' });
  } catch (error) {
    console.error('Error clearing history:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
