const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// Get user bookmarks
router.get('/bookmarks', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const [bookmarks] = await pool.query(`
      SELECT d.* FROM destinations d
      INNER JOIN bookmarks b ON d.id = b.destination_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [userId]);

    res.json({ status: 'success', data: bookmarks });
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Add bookmark
router.post('/bookmarks/:destinationId', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { destinationId } = req.params;

    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    await pool.query(
      'INSERT INTO bookmarks (user_id, destination_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP',
      [userId, destinationId]
    );

    res.json({ status: 'success', message: 'Destination bookmarked' });
  } catch (error) {
    console.error('Error adding bookmark:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Remove bookmark
router.delete('/bookmarks/:destinationId', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { destinationId } = req.params;

    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    await pool.query(
      'DELETE FROM bookmarks WHERE user_id = ? AND destination_id = ?',
      [userId, destinationId]
    );

    res.json({ status: 'success', message: 'Bookmark removed' });
  } catch (error) {
    console.error('Error removing bookmark:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Check if destination is bookmarked
router.get('/bookmarks/:destinationId/check', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { destinationId } = req.params;

    if (!userId) {
      return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }

    const [result] = await pool.query(
      'SELECT 1 FROM bookmarks WHERE user_id = ? AND destination_id = ?',
      [userId, destinationId]
    );

    res.json({ status: 'success', isBookmarked: result.length > 0 });
  } catch (error) {
    console.error('Error checking bookmark:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
