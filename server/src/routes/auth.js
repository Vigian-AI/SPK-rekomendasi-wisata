const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Username, email, and password are required' 
      });
    }

    // Check if user exists
    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ?', 
      [username, email]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({ 
        status: 'error', 
        message: 'Username or email already exists' 
      });
    }

    // Insert new user
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password]
    );

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      userId: result.insertId
    });
  } catch (error) {
    console.error('Error in register:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;

    if (!usernameOrEmail || !password) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Username/email and password are required' 
      });
    }

    const [users] = await pool.query(
      'SELECT id, username, email, password FROM users WHERE username = ? OR email = ?',
      [usernameOrEmail, usernameOrEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Invalid credentials' 
      });
    }

    const user = users[0];

    // Note: In production, use bcrypt for password hashing
    if (user.password !== password) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Invalid credentials' 
      });
    }

    res.json({
      status: 'success',
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
