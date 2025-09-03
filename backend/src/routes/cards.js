const express = require('express');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const { authenticateKeycloak, authorizeKeycloakResourceOwnership } = require('../middleware/keycloak');
const { validateBody, validateQuery, validateParams, commonParamSchemas } = require('../middleware/validation');
const { cardsSchemas } = require('../validation/cards.schemas');

const router = express.Router();

// Zod validation will be used directly in routes

// Generate unique slug
const generateSlug = async (baseSlug) => {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db.query('SELECT id FROM business_cards WHERE slug = $1', [slug]);
    if (existing.rows.length === 0) {
      return slug;
    }
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
};

// Create QR code
const generateQRCode = async (url) => {
  try {
    return await QRCode.toDataURL(url);
  } catch (error) {
    console.error('QR code generation error:', error);
    return null;
  }
};

// Get user's cards
router.get('/', authenticateKeycloak, validateQuery(cardsSchemas.searchCards), async (req, res) => {
  try {
    const { page, limit, query: search, templateId, isPublic, isActive, tags, dateFrom, dateTo, sortBy, sortOrder } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT bc.*, t.name as template_name, t.preview_image
      FROM business_cards bc
      JOIN templates t ON bc.template_id = t.id
      WHERE bc.user_id = $1
    `;
    let params = [req.user.id];

    if (search) {
      query += ' AND (bc.title ILIKE $2 OR bc.slug ILIKE $2)';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY bc.updated_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM business_cards WHERE user_id = $1';
    let countParams = [req.user.id];

    if (search) {
      countQuery += ' AND (title ILIKE $2 OR slug ILIKE $2)';
      countParams.push(`%${search}%`);
    }

    const countResult = await db.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      cards: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get cards error:', error);
    res.status(500).json({ error: 'Failed to retrieve cards' });
  }
});

// Get single card
router.get('/:id', authenticateKeycloak, authorizeKeycloakResourceOwnership, async (req, res) => {
  try {
    const query = `
      SELECT bc.*, t.name as template_name, t.html_structure, t.css_styles
      FROM business_cards bc
      JOIN templates t ON bc.template_id = t.id
      WHERE bc.id = $1
    `;

    const result = await db.query(query, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get card error:', error);
    res.status(500).json({ error: 'Failed to retrieve card' });
  }
});

// Create new card
router.post('/', authenticateKeycloak, validateBody(cardsSchemas.createCard), async (req, res) => {
  try {
    const { title, templateId, data, socialLinks, slug: requestedSlug, isPublic, analyticsEnabled, seoSettings } = req.body;

    // Verify template exists
    const templateResult = await db.query('SELECT id FROM templates WHERE id = $1 AND is_active = true', [templateId]);
    if (templateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid template ID' });
    }

    // Generate slug
    const baseSlug = requestedSlug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = await generateSlug(baseSlug);

    // Create card
    const cardId = uuidv4();
    const cardUrl = `${process.env.FRONTEND_URL}/card/${slug}`;
    const qrCode = await generateQRCode(cardUrl);

    const query = `
      INSERT INTO business_cards (id, user_id, template_id, slug, title, data, qr_code, is_public, analytics_enabled)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await db.query(query, [
      cardId,
      req.user.id,
      templateId,
      slug,
      title,
      JSON.stringify(data),
      qrCode,
      isPublic,
      analyticsEnabled,
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create card error:', error);
    res.status(500).json({ error: 'Failed to create card' });
  }
});

// Update card
router.put('/:id', authenticateKeycloak, authorizeKeycloakResourceOwnership, validateBody(cardsSchemas.updateCard), async (req, res) => {
  try {
    const { title, templateId, data, slug: requestedSlug, isPublic, analyticsEnabled } = req.body;

    // Verify template exists
    const templateResult = await db.query('SELECT id FROM templates WHERE id = $1 AND is_active = true', [templateId]);
    if (templateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid template ID' });
    }

    // Handle slug update if provided
    let slug;
    if (requestedSlug) {
      const currentCard = await db.query('SELECT slug FROM business_cards WHERE id = $1', [req.params.id]);
      if (currentCard.rows[0].slug !== requestedSlug) {
        const baseSlug = requestedSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/(^-|-$)/g, '');
        slug = await generateSlug(baseSlug);
      } else {
        slug = requestedSlug;
      }
    }

    // Update QR code if slug changed
    let qrCode;
    if (slug) {
      const cardUrl = `${process.env.FRONTEND_URL}/card/${slug}`;
      qrCode = await generateQRCode(cardUrl);
    }

    const query = `
      UPDATE business_cards 
      SET title = $1, template_id = $2, data = $3, 
          ${slug ? 'slug = $4, qr_code = $5,' : ''} 
          is_public = $${slug ? '6' : '4'}, 
          analytics_enabled = $${slug ? '7' : '5'}, 
          updated_at = NOW()
      WHERE id = $${slug ? '8' : '6'}
      RETURNING *
    `;

    const params = [title, templateId, JSON.stringify(data)];
    if (slug) {
      params.push(slug, qrCode);
    }
    params.push(isPublic, analyticsEnabled, req.params.id);

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update card error:', error);
    res.status(500).json({ error: 'Failed to update card' });
  }
});

// Delete card
router.delete('/:id', authenticateKeycloak, authorizeKeycloakResourceOwnership, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM business_cards WHERE id = $1 RETURNING id', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    console.error('Delete card error:', error);
    res.status(500).json({ error: 'Failed to delete card' });
  }
});

// Get card analytics
router.get('/:id/analytics', authenticateKeycloak, authorizeKeycloakResourceOwnership, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let dateFilter = '';
    switch (period) {
      case '7d':
        dateFilter = "AND visited_at >= NOW() - INTERVAL '7 days'";
        break;
      case '30d':
        dateFilter = "AND visited_at >= NOW() - INTERVAL '30 days'";
        break;
      case '90d':
        dateFilter = "AND visited_at >= NOW() - INTERVAL '90 days'";
        break;
      default:
        dateFilter = "AND visited_at >= NOW() - INTERVAL '30 days'";
    }

    // Get view statistics
    const statsQuery = `
      SELECT 
        COUNT(*) as total_views,
        COUNT(DISTINCT visitor_ip) as unique_visitors,
        COUNT(DISTINCT DATE(visited_at)) as days_with_views
      FROM card_analytics 
      WHERE card_id = $1 ${dateFilter}
    `;

    // Get daily views
    const dailyQuery = `
      SELECT 
        DATE(visited_at) as date,
        COUNT(*) as views,
        COUNT(DISTINCT visitor_ip) as unique_visitors
      FROM card_analytics 
      WHERE card_id = $1 ${dateFilter}
      GROUP BY DATE(visited_at)
      ORDER BY date DESC
    `;

    // Get top referrers
    const referrersQuery = `
      SELECT 
        referrer,
        COUNT(*) as count
      FROM card_analytics 
      WHERE card_id = $1 AND referrer IS NOT NULL ${dateFilter}
      GROUP BY referrer
      ORDER BY count DESC
      LIMIT 10
    `;

    const [statsResult, dailyResult, referrersResult] = await Promise.all([
      db.query(statsQuery, [req.params.id]),
      db.query(dailyQuery, [req.params.id]),
      db.query(referrersQuery, [req.params.id]),
    ]);

    res.json({
      stats: statsResult.rows[0],
      dailyViews: dailyResult.rows,
      topReferrers: referrersResult.rows,
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
});

module.exports = router;