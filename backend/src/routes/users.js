const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const db = require('../database/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const updateUserValidation = [
  body('firstName').optional().trim().isLength({ min: 1 }).withMessage('First name cannot be empty'),
  body('lastName').optional().trim().isLength({ min: 1 }).withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];

const updateLanguageValidation = [
  body('language').isIn(['en', 'de']).withMessage('Language must be en or de'),
];

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.gdpr_consent, 
             u.email_verified, u.last_login, u.created_at, u.language_preference,
             o.name as organization_name
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      WHERE u.id = $1
    `;

    const result = await db.query(query, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    
    // Get user's card count
    const cardCountResult = await db.query('SELECT COUNT(*) FROM business_cards WHERE user_id = $1', [user.id]);
    
    res.json({
      ...user,
      card_count: parseInt(cardCountResult.rows[0].count),
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, updateUserValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, email } = req.body;
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (firstName !== undefined) {
      updates.push(`first_name = $${paramCount}`);
      values.push(firstName);
      paramCount++;
    }

    if (lastName !== undefined) {
      updates.push(`last_name = $${paramCount}`);
      values.push(lastName);
      paramCount++;
    }

    if (email !== undefined) {
      // Check if email is already taken by another user
      const existingUser = await db.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, req.user.id]);
      if (existingUser.rows.length > 0) {
        return res.status(409).json({ error: 'Email already in use' });
      }

      updates.push(`email = $${paramCount}`);
      updates.push(`email_verified = false`);
      values.push(email);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(req.user.id);

    const query = `
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, role, email_verified
    `;

    const result = await db.query(query, values);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/password', authenticateToken, changePasswordValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    // Verify current password
    const userResult = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await db.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [
      newPasswordHash,
      req.user.id,
    ]);

    // Invalidate all existing sessions for security
    await db.query('DELETE FROM sessions WHERE user_id = $1', [req.user.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Update language preference
router.patch('/language', authenticateToken, updateLanguageValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { language } = req.body;

    // Update language preference
    await db.query('UPDATE users SET language_preference = $1, updated_at = NOW() WHERE id = $2', [
      language,
      req.user.id,
    ]);

    res.json({ message: 'Language preference updated successfully', language });
  } catch (error) {
    console.error('Update language preference error:', error);
    res.status(500).json({ error: 'Failed to update language preference' });
  }
});

// Delete user account (GDPR right to be forgotten)
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'Password confirmation required' });
    }

    // Verify password
    const userResult = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    // Start transaction for account deletion
    await db.query('BEGIN');

    try {
      // Delete user's data in correct order (due to foreign key constraints)
      await db.query('DELETE FROM card_analytics WHERE card_id IN (SELECT id FROM business_cards WHERE user_id = $1)', [req.user.id]);
      await db.query('DELETE FROM business_cards WHERE user_id = $1', [req.user.id]);
      await db.query('DELETE FROM sessions WHERE user_id = $1', [req.user.id]);
      await db.query('DELETE FROM data_exports WHERE user_id = $1', [req.user.id]);
      
      // Anonymize audit logs (keep for compliance but remove PII)
      await db.query('UPDATE audit_logs SET user_id = NULL WHERE user_id = $1', [req.user.id]);
      
      // Delete user
      await db.query('DELETE FROM users WHERE id = $1', [req.user.id]);

      await db.query('COMMIT');

      res.json({ message: 'Account deleted successfully' });
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Get user's dashboard stats
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Get card statistics
    const cardStatsQuery = `
      SELECT 
        COUNT(*) as total_cards,
        COUNT(CASE WHEN is_public = true THEN 1 END) as public_cards,
        COUNT(CASE WHEN analytics_enabled = true THEN 1 END) as cards_with_analytics
      FROM business_cards 
      WHERE user_id = $1
    `;

    // Get view statistics (last 30 days)
    const viewStatsQuery = `
      SELECT 
        COUNT(*) as total_views,
        COUNT(DISTINCT visitor_ip) as unique_visitors
      FROM card_analytics ca
      JOIN business_cards bc ON ca.card_id = bc.id
      WHERE bc.user_id = $1 AND ca.visited_at >= NOW() - INTERVAL '30 days'
    `;

    // Get recent activity
    const recentActivityQuery = `
      SELECT 
        bc.title,
        bc.slug,
        COUNT(*) as views,
        MAX(ca.visited_at) as last_view
      FROM business_cards bc
      LEFT JOIN card_analytics ca ON bc.id = ca.card_id AND ca.visited_at >= NOW() - INTERVAL '7 days'
      WHERE bc.user_id = $1
      GROUP BY bc.id, bc.title, bc.slug
      ORDER BY views DESC, bc.updated_at DESC
      LIMIT 5
    `;

    const [cardStats, viewStats, recentActivity] = await Promise.all([
      db.query(cardStatsQuery, [req.user.id]),
      db.query(viewStatsQuery, [req.user.id]),
      db.query(recentActivityQuery, [req.user.id]),
    ]);

    res.json({
      cardStats: cardStats.rows[0],
      viewStats: viewStats.rows[0],
      recentActivity: recentActivity.rows,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to retrieve dashboard data' });
  }
});

module.exports = router;