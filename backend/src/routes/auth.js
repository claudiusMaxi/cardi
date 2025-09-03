const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');
const { validateBody, commonParamSchemas } = require('../middleware/validation');
const { authSchemas } = require('../validation/auth.schemas');

const router = express.Router();

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Zod validation middleware will be used directly in routes

// Generate tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// Register
router.post('/register', authLimiter, validateBody(authSchemas.register), async (req, res) => {
  try {
    const { email, password, firstName, lastName, gdprConsent, organizationId, role, languagePreference } = req.body;

    // Check if user already exists
    const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Get organization ID (use provided or default)
    let finalOrgId = organizationId;
    if (!finalOrgId) {
      const orgResult = await db.query('SELECT id FROM organizations ORDER BY created_at LIMIT 1');
      finalOrgId = orgResult.rows[0]?.id;
    }

    // Create user
    const userQuery = `
      INSERT INTO users (email, password_hash, first_name, last_name, organization_id, role, gdpr_consent, gdpr_consent_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING id, email, first_name, last_name, role, created_at
    `;

    const userResult = await db.query(userQuery, [
      email,
      passwordHash,
      firstName,
      lastName,
      finalOrgId,
      role || 'user',
      gdprConsent
    ]);

    const user = userResult.rows[0];
    const { accessToken, refreshToken } = generateTokens(user.id);

    // Store refresh token
    await db.query(
      'INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')',
      [user.id, refreshToken]
    );

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', authLimiter, validateBody(authSchemas.login), async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    // Find user
    const userResult = await db.query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id);

    // Store refresh token (extend expiration if remember me is enabled)
    const sessionDuration = rememberMe ? '30 days' : '7 days';
    await db.query(
      `INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES ($1, $2, NOW() + INTERVAL '${sessionDuration}')`,
      [user.id, refreshToken]
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Refresh token
router.post('/refresh', validateBody(authSchemas.refreshToken), async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if session exists and is valid
    const sessionResult = await db.query(
      'SELECT * FROM sessions WHERE refresh_token = $1 AND expires_at > NOW()',
      [refreshToken]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.userId);

    // Update session with new refresh token
    await db.query(
      'UPDATE sessions SET refresh_token = $1, expires_at = NOW() + INTERVAL \'7 days\' WHERE refresh_token = $2',
      [newRefreshToken, refreshToken]
    );

    res.json({
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ error: 'Token refresh failed' });
  }
});

// Logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Remove the specific session
      await db.query('DELETE FROM sessions WHERE refresh_token = $1', [refreshToken]);
    } else {
      // Remove all sessions for the user
      await db.query('DELETE FROM sessions WHERE user_id = $1', [req.user.id]);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      gdprConsent: user.gdpr_consent,
      emailVerified: user.email_verified,
      lastLogin: user.last_login,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user information' });
  }
});

module.exports = router;