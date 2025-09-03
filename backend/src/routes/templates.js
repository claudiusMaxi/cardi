const express = require('express');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all active templates
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT id, name, description, preview_image, created_at
      FROM templates 
      WHERE is_active = true 
      ORDER BY created_at ASC
    `;

    const result = await db.query(query);

    res.json(result.rows);
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Failed to retrieve templates' });
  }
});

// Get single template with full structure
router.get('/:id', async (req, res) => {
  try {
    const query = `
      SELECT id, name, description, html_structure, css_styles, preview_image
      FROM templates 
      WHERE id = $1 AND is_active = true
    `;

    const result = await db.query(query, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Failed to retrieve template' });
  }
});

// Preview template with sample data
router.post('/:id/preview', async (req, res) => {
  try {
    const { data } = req.body;

    const templateQuery = `
      SELECT html_structure, css_styles
      FROM templates 
      WHERE id = $1 AND is_active = true
    `;

    const templateResult = await db.query(templateQuery, [req.params.id]);

    if (templateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = templateResult.rows[0];
    
    // Generate preview HTML (in a real implementation, you'd use a proper template engine)
    const sampleData = data || {
      name: 'John Doe',
      title: 'Software Engineer',
      company: 'Tech Corp',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      website: 'https://johndoe.com',
      linkedin: 'https://linkedin.com/in/johndoe',
      twitter: 'https://twitter.com/johndoe',
    };

    let html = template.html_structure;
    
    // Simple template replacement (in production, use a proper template engine)
    Object.keys(sampleData).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(regex, sampleData[key] || '');
    });

    res.json({
      html,
      css: template.css_styles,
      data: sampleData,
    });
  } catch (error) {
    console.error('Preview template error:', error);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
});

module.exports = router;