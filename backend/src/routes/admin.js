const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const db = require('../database/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(authorizeRoles('super_admin', 'org_admin'));

// Admin dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const isOrgAdmin = req.user.role === 'org_admin';
    const orgFilter = isOrgAdmin ? 'AND u.organization_id = $1' : '';
    const params = isOrgAdmin ? [req.user.organization_id] : [];

    // Get user statistics
    const userStatsQuery = `
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_users,
        COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as new_users_30d,
        COUNT(CASE WHEN last_login >= NOW() - INTERVAL '7 days' THEN 1 END) as active_users_7d
      FROM users u
      WHERE 1=1 ${orgFilter}
    `;

    // Get card statistics
    const cardStatsQuery = `
      SELECT 
        COUNT(*) as total_cards,
        COUNT(CASE WHEN is_public = true THEN 1 END) as public_cards,
        COUNT(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 END) as new_cards_30d,
        AVG(view_count) as avg_views_per_card
      FROM business_cards bc
      JOIN users u ON bc.user_id = u.id
      WHERE bc.is_active = true ${orgFilter}
    `;

    // Get analytics statistics
    const analyticsStatsQuery = `
      SELECT 
        COUNT(*) as total_views,
        COUNT(DISTINCT visitor_ip) as unique_visitors,
        COUNT(CASE WHEN visited_at >= NOW() - INTERVAL '30 days' THEN 1 END) as views_30d
      FROM card_analytics ca
      JOIN business_cards bc ON ca.card_id = bc.id
      JOIN users u ON bc.user_id = u.id
      WHERE 1=1 ${orgFilter}
    `;

    // Get template usage
    const templateUsageQuery = `
      SELECT 
        t.name,
        t.id,
        COUNT(bc.id) as usage_count
      FROM templates t
      LEFT JOIN business_cards bc ON t.id = bc.template_id
      LEFT JOIN users u ON bc.user_id = u.id
      WHERE t.is_active = true ${orgFilter ? 'AND (bc.id IS NULL OR ' + orgFilter.replace('AND', '') + ')' : ''}
      GROUP BY t.id, t.name
      ORDER BY usage_count DESC
    `;

    const [userStats, cardStats, analyticsStats, templateUsage] = await Promise.all([
      db.query(userStatsQuery, params),
      db.query(cardStatsQuery, params),
      db.query(analyticsStatsQuery, params),
      db.query(templateUsageQuery, params),
    ]);

    res.json({
      userStats: userStats.rows[0],
      cardStats: {
        ...cardStats.rows[0],
        avg_views_per_card: parseFloat(cardStats.rows[0].avg_views_per_card || 0).toFixed(2),
      },
      analyticsStats: analyticsStats.rows[0],
      templateUsage: templateUsage.rows,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ error: 'Failed to retrieve dashboard data' });
  }
});

// Get all users with pagination and search
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', role = '', active = '' } = req.query;
    const offset = (page - 1) * limit;
    
    const isOrgAdmin = req.user.role === 'org_admin';
    let conditions = isOrgAdmin ? ['u.organization_id = $1'] : ['1=1'];
    let params = isOrgAdmin ? [req.user.organization_id] : [];
    let paramIndex = params.length + 1;

    // Add search filter
    if (search) {
      conditions.push(`(u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Add role filter
    if (role) {
      conditions.push(`u.role = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }

    // Add active filter
    if (active !== '') {
      conditions.push(`u.is_active = $${paramIndex}`);
      params.push(active === 'true');
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');

    const query = `
      SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role, u.is_active,
        u.gdpr_consent, u.last_login, u.created_at,
        o.name as organization_name,
        COUNT(bc.id) as card_count
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      LEFT JOIN business_cards bc ON u.id = bc.user_id
      WHERE ${whereClause}
      GROUP BY u.id, o.name
      ORDER BY u.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);

    // Get total count
    const countQuery = `
      SELECT COUNT(DISTINCT u.id)
      FROM users u
      LEFT JOIN organizations o ON u.organization_id = o.id
      WHERE ${whereClause}
    `;

    const [result, countResult] = await Promise.all([
      db.query(query, params),
      db.query(countQuery, params.slice(0, -2)), // Remove limit and offset for count
    ]);

    const total = parseInt(countResult.rows[0].count);

    res.json({
      users: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to retrieve users' });
  }
});

// Create new user
router.post('/users', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().isLength({ min: 1 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1 }).withMessage('Last name is required'),
  body('role').isIn(['super_admin', 'org_admin', 'user', 'viewer']).withMessage('Valid role is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, role } = req.body;

    // Check role permissions
    if (req.user.role === 'org_admin' && ['super_admin'].includes(role)) {
      return res.status(403).json({ error: 'Insufficient permissions to create this role' });
    }

    // Check if user already exists
    const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Use admin's organization for org_admin, or default for super_admin
    const organizationId = req.user.role === 'org_admin' ? 
      req.user.organization_id : 
      (await db.query('SELECT id FROM organizations ORDER BY created_at LIMIT 1')).rows[0]?.id;

    // Create user
    const userQuery = `
      INSERT INTO users (email, password_hash, first_name, last_name, role, organization_id, gdpr_consent, gdpr_consent_date)
      VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
      RETURNING id, email, first_name, last_name, role, created_at
    `;

    const result = await db.query(userQuery, [
      email, passwordHash, firstName, lastName, role, organizationId
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { firstName, lastName, role, isActive } = req.body;

    // Check if user exists and permissions
    const userQuery = req.user.role === 'org_admin' ?
      'SELECT * FROM users WHERE id = $1 AND organization_id = $2' :
      'SELECT * FROM users WHERE id = $1';
    
    const params = req.user.role === 'org_admin' ? [userId, req.user.organization_id] : [userId];
    const userResult = await db.query(userQuery, params);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check role permissions
    if (req.user.role === 'org_admin' && role && ['super_admin'].includes(role)) {
      return res.status(403).json({ error: 'Insufficient permissions to assign this role' });
    }

    // Build update query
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

    if (role !== undefined) {
      updates.push(`role = $${paramCount}`);
      values.push(role);
      paramCount++;
    }

    if (isActive !== undefined) {
      updates.push(`is_active = $${paramCount}`);
      values.push(isActive);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(userId);

    const updateQuery = `
      UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, role, is_active
    `;

    const result = await db.query(updateQuery, values);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user (soft delete by deactivating)
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists and permissions
    const userQuery = req.user.role === 'org_admin' ?
      'SELECT * FROM users WHERE id = $1 AND organization_id = $2 AND role != $3' :
      'SELECT * FROM users WHERE id = $1';
    
    const params = req.user.role === 'org_admin' ? 
      [userId, req.user.organization_id, 'super_admin'] : 
      [userId];
    
    const userResult = await db.query(userQuery, params);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found or insufficient permissions' });
    }

    // Prevent self-deletion
    if (userId === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    // Soft delete (deactivate)
    await db.query('UPDATE users SET is_active = false, updated_at = NOW() WHERE id = $1', [userId]);

    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const { page = 1, limit = 50, userId = '', action = '', resourceType = '' } = req.query;
    const offset = (page - 1) * limit;
    
    const isOrgAdmin = req.user.role === 'org_admin';
    let conditions = ['1=1'];
    let params = [];
    let paramIndex = 1;

    // For org admins, only show logs from their organization
    if (isOrgAdmin) {
      conditions.push(`(al.user_id IS NULL OR u.organization_id = $${paramIndex})`);
      params.push(req.user.organization_id);
      paramIndex++;
    }

    // Add filters
    if (userId) {
      conditions.push(`al.user_id = $${paramIndex}`);
      params.push(userId);
      paramIndex++;
    }

    if (action) {
      conditions.push(`al.action = $${paramIndex}`);
      params.push(action);
      paramIndex++;
    }

    if (resourceType) {
      conditions.push(`al.resource_type = $${paramIndex}`);
      params.push(resourceType);
      paramIndex++;
    }

    const whereClause = conditions.join(' AND ');

    const query = `
      SELECT 
        al.id, al.action, al.resource_type, al.resource_id, al.ip_address, al.created_at,
        u.email as user_email, u.first_name, u.last_name
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE ${whereClause}
      ORDER BY al.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);

    // Get total count
    const countQuery = `
      SELECT COUNT(*)
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE ${whereClause}
    `;

    const [result, countResult] = await Promise.all([
      db.query(query, params),
      db.query(countQuery, params.slice(0, -2)),
    ]);

    const total = parseInt(countResult.rows[0].count);

    res.json({
      logs: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Failed to retrieve audit logs' });
  }
});

// Get system analytics
router.get('/analytics', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const isOrgAdmin = req.user.role === 'org_admin';
    
    let dateFilter = '';
    switch (period) {
      case '7d':
        dateFilter = "AND created_at >= NOW() - INTERVAL '7 days'";
        break;
      case '30d':
        dateFilter = "AND created_at >= NOW() - INTERVAL '30 days'";
        break;
      case '90d':
        dateFilter = "AND created_at >= NOW() - INTERVAL '90 days'";
        break;
      default:
        dateFilter = "AND created_at >= NOW() - INTERVAL '30 days'";
    }

    const orgFilter = isOrgAdmin ? 'AND u.organization_id = $1' : '';
    const params = isOrgAdmin ? [req.user.organization_id] : [];

    // Daily user registrations
    const userGrowthQuery = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as new_users
      FROM users u
      WHERE 1=1 ${dateFilter} ${orgFilter}
      GROUP BY DATE(created_at)
      ORDER BY date
    `;

    // Daily card creations
    const cardGrowthQuery = `
      SELECT 
        DATE(bc.created_at) as date,
        COUNT(*) as new_cards
      FROM business_cards bc
      JOIN users u ON bc.user_id = u.id
      WHERE 1=1 ${dateFilter.replace('created_at', 'bc.created_at')} ${orgFilter}
      GROUP BY DATE(bc.created_at)
      ORDER BY date
    `;

    // Top referrers
    const referrersQuery = `
      SELECT 
        ca.referrer,
        COUNT(*) as count
      FROM card_analytics ca
      JOIN business_cards bc ON ca.card_id = bc.id
      JOIN users u ON bc.user_id = u.id
      WHERE ca.referrer IS NOT NULL ${dateFilter.replace('created_at', 'ca.visited_at')} ${orgFilter}
      GROUP BY ca.referrer
      ORDER BY count DESC
      LIMIT 10
    `;

    const [userGrowth, cardGrowth, topReferrers] = await Promise.all([
      db.query(userGrowthQuery, params),
      db.query(cardGrowthQuery, params),
      db.query(referrersQuery, params),
    ]);

    res.json({
      userGrowth: userGrowth.rows,
      cardGrowth: cardGrowth.rows,
      topReferrers: topReferrers.rows,
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
});

// Bulk create cards for users (admin feature)
router.post('/bulk-create-cards', [
  body('users').isArray({ min: 1 }).withMessage('Users array is required'),
  body('templateId').isUUID().withMessage('Valid template ID is required'),
  body('cardData').isObject().withMessage('Card data is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { users, templateId, cardData } = req.body;

    // Verify template exists
    const templateResult = await db.query('SELECT id FROM templates WHERE id = $1 AND is_active = true', [templateId]);
    if (templateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid template ID' });
    }

    const createdCards = [];
    const errors_list = [];

    for (const userData of users) {
      try {
        const { userId, title, slug, customData = {} } = userData;

        // Verify user exists and permissions
        const userQuery = req.user.role === 'org_admin' ?
          'SELECT * FROM users WHERE id = $1 AND organization_id = $2' :
          'SELECT * FROM users WHERE id = $1';
        
        const userParams = req.user.role === 'org_admin' ? [userId, req.user.organization_id] : [userId];
        const userResult = await db.query(userQuery, userParams);

        if (userResult.rows.length === 0) {
          errors_list.push({ userId, error: 'User not found or no permission' });
          continue;
        }

        // Generate unique slug
        const baseSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        let finalSlug = baseSlug;
        let counter = 1;

        while (true) {
          const existing = await db.query('SELECT id FROM business_cards WHERE slug = $1', [finalSlug]);
          if (existing.rows.length === 0) break;
          finalSlug = `${baseSlug}-${counter}`;
          counter++;
        }

        // Merge card data
        const mergedData = { ...cardData, ...customData };

        // Create card
        const cardQuery = `
          INSERT INTO business_cards (user_id, template_id, slug, title, data, is_public, analytics_enabled)
          VALUES ($1, $2, $3, $4, $5, true, true)
          RETURNING *
        `;

        const cardResult = await db.query(cardQuery, [
          userId, templateId, finalSlug, title, JSON.stringify(mergedData)
        ]);

        createdCards.push(cardResult.rows[0]);
      } catch (cardError) {
        console.error('Bulk create card error:', cardError);
        errors_list.push({ userId: userData.userId, error: 'Failed to create card' });
      }
    }

    res.status(207).json({
      message: 'Bulk card creation completed',
      created: createdCards.length,
      errors: errors_list.length,
      createdCards,
      errors: errors_list,
    });
  } catch (error) {
    console.error('Bulk create cards error:', error);
    res.status(500).json({ error: 'Failed to create cards' });
  }
});

module.exports = router;