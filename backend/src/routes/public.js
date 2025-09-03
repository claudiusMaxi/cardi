const express = require('express');
const db = require('../database/db');

const router = express.Router();

// Get public business card by slug
router.get('/card/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const query = `
      SELECT 
        bc.id, bc.title, bc.data, bc.slug, bc.qr_code, bc.view_count,
        t.name as template_name, t.html_structure, t.css_styles,
        u.first_name, u.last_name
      FROM business_cards bc
      JOIN templates t ON bc.template_id = t.id
      JOIN users u ON bc.user_id = u.id
      WHERE bc.slug = $1 AND bc.is_public = true AND bc.is_active = true
    `;

    const result = await db.query(query, [slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Business card not found' });
    }

    const card = result.rows[0];

    // Track analytics if enabled and not from the card owner
    const userAgent = req.get('User-Agent');
    const visitorIp = req.ip || req.connection.remoteAddress;
    const referrer = req.get('Referrer');

    // Log the view (you might want to add rate limiting here)
    if (card.analytics_enabled) {
      const analyticsQuery = `
        INSERT INTO card_analytics (card_id, visitor_ip, user_agent, referrer)
        VALUES ($1, $2, $3, $4)
      `;
      
      try {
        await db.query(analyticsQuery, [card.id, visitorIp, userAgent, referrer]);
        
        // Update view count
        await db.query('UPDATE business_cards SET view_count = view_count + 1 WHERE id = $1', [card.id]);
      } catch (analyticsError) {
        // Don't fail the request if analytics tracking fails
        console.error('Analytics tracking error:', analyticsError);
      }
    }

    res.json({
      id: card.id,
      title: card.title,
      data: card.data,
      slug: card.slug,
      qrCode: card.qr_code,
      viewCount: card.view_count,
      template: {
        name: card.template_name,
        htmlStructure: card.html_structure,
        cssStyles: card.css_styles,
      },
      owner: {
        firstName: card.first_name,
        lastName: card.last_name,
      },
    });
  } catch (error) {
    console.error('Get public card error:', error);
    res.status(500).json({ error: 'Failed to retrieve business card' });
  }
});

// Search public business cards
router.get('/cards/search', async (req, res) => {
  try {
    const { q, limit = 10, offset = 0 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const query = `
      SELECT 
        bc.id, bc.title, bc.slug, bc.view_count, bc.created_at,
        t.name as template_name, t.preview_image,
        u.first_name, u.last_name
      FROM business_cards bc
      JOIN templates t ON bc.template_id = t.id
      JOIN users u ON bc.user_id = u.id
      WHERE bc.is_public = true AND bc.is_active = true
        AND (bc.title ILIKE $1 OR bc.data::text ILIKE $1 OR u.first_name ILIKE $1 OR u.last_name ILIKE $1)
      ORDER BY bc.view_count DESC, bc.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const searchTerm = `%${q.trim()}%`;
    const result = await db.query(query, [searchTerm, limit, offset]);

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) 
      FROM business_cards bc
      JOIN users u ON bc.user_id = u.id
      WHERE bc.is_public = true AND bc.is_active = true
        AND (bc.title ILIKE $1 OR bc.data::text ILIKE $1 OR u.first_name ILIKE $1 OR u.last_name ILIKE $1)
    `;

    const countResult = await db.query(countQuery, [searchTerm]);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      cards: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total,
        hasMore: parseInt(offset) + parseInt(limit) < total,
      },
    });
  } catch (error) {
    console.error('Search cards error:', error);
    res.status(500).json({ error: 'Failed to search business cards' });
  }
});

// Get trending/popular cards
router.get('/cards/trending', async (req, res) => {
  try {
    const { limit = 10, period = '7d' } = req.query;

    let dateFilter = '';
    switch (period) {
      case '24h':
        dateFilter = "AND ca.visited_at >= NOW() - INTERVAL '24 hours'";
        break;
      case '7d':
        dateFilter = "AND ca.visited_at >= NOW() - INTERVAL '7 days'";
        break;
      case '30d':
        dateFilter = "AND ca.visited_at >= NOW() - INTERVAL '30 days'";
        break;
      default:
        dateFilter = "AND ca.visited_at >= NOW() - INTERVAL '7 days'";
    }

    const query = `
      SELECT 
        bc.id, bc.title, bc.slug, bc.view_count, bc.created_at,
        t.name as template_name, t.preview_image,
        u.first_name, u.last_name,
        COUNT(ca.id) as recent_views
      FROM business_cards bc
      JOIN templates t ON bc.template_id = t.id
      JOIN users u ON bc.user_id = u.id
      LEFT JOIN card_analytics ca ON bc.id = ca.card_id ${dateFilter}
      WHERE bc.is_public = true AND bc.is_active = true
      GROUP BY bc.id, t.id, u.id
      ORDER BY recent_views DESC, bc.view_count DESC
      LIMIT $1
    `;

    const result = await db.query(query, [limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get trending cards error:', error);
    res.status(500).json({ error: 'Failed to retrieve trending cards' });
  }
});

// Generate vCard for a business card
router.get('/card/:slug/vcard', async (req, res) => {
  try {
    const { slug } = req.params;

    const query = `
      SELECT bc.title, bc.data, u.first_name, u.last_name
      FROM business_cards bc
      JOIN users u ON bc.user_id = u.id
      WHERE bc.slug = $1 AND bc.is_public = true AND bc.is_active = true
    `;

    const result = await db.query(query, [slug]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Business card not found' });
    }

    const card = result.rows[0];
    const data = card.data;

    // Generate vCard content
    const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${data.name || `${card.first_name} ${card.last_name}`}
N:${card.last_name};${card.first_name};;;
ORG:${data.company || ''}
TITLE:${data.title || ''}
EMAIL:${data.email || ''}
TEL:${data.phone || ''}
URL:${data.website || ''}
NOTE:${card.title}
END:VCARD`;

    res.set({
      'Content-Type': 'text/vcard',
      'Content-Disposition': `attachment; filename="${slug}.vcf"`,
    });

    res.send(vcard);
  } catch (error) {
    console.error('Generate vCard error:', error);
    res.status(500).json({ error: 'Failed to generate vCard' });
  }
});

module.exports = router;