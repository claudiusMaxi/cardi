const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Update GDPR consent
router.post('/consent', authenticateToken, async (req, res) => {
  try {
    const { consent, analyticsConsent = false } = req.body;

    if (typeof consent !== 'boolean') {
      return res.status(400).json({ error: 'Consent must be a boolean value' });
    }

    const query = `
      UPDATE users 
      SET gdpr_consent = $1, 
          gdpr_consent_date = NOW(),
          updated_at = NOW()
      WHERE id = $2
      RETURNING gdpr_consent, gdpr_consent_date
    `;

    const result = await db.query(query, [consent, req.user.id]);

    // If user revokes consent, disable analytics on all their cards
    if (!consent) {
      await db.query('UPDATE business_cards SET analytics_enabled = false WHERE user_id = $1', [req.user.id]);
    }

    res.json({
      message: 'Consent updated successfully',
      consent: result.rows[0].gdpr_consent,
      consentDate: result.rows[0].gdpr_consent_date,
    });
  } catch (error) {
    console.error('Update consent error:', error);
    res.status(500).json({ error: 'Failed to update consent' });
  }
});

// Request data export
router.post('/export', authenticateToken, async (req, res) => {
  try {
    const { exportType = 'full' } = req.body; // 'full', 'cards', 'analytics'

    // Check if user has given GDPR consent
    if (!req.user.gdpr_consent) {
      return res.status(400).json({ error: 'GDPR consent required for data export' });
    }

    // Check if there's already a pending export
    const existingExport = await db.query(
      'SELECT id FROM data_exports WHERE user_id = $1 AND status IN ($2, $3)',
      [req.user.id, 'pending', 'processing']
    );

    if (existingExport.rows.length > 0) {
      return res.status(409).json({ error: 'Export already in progress' });
    }

    // Create export request
    const exportId = uuidv4();
    const query = `
      INSERT INTO data_exports (id, user_id, export_type, status, expires_at)
      VALUES ($1, $2, $3, 'pending', NOW() + INTERVAL '7 days')
      RETURNING id, export_type, status, requested_at
    `;

    const result = await db.query(query, [exportId, req.user.id, exportType]);

    // Process export asynchronously
    processDataExport(exportId, req.user.id, exportType);

    res.status(202).json({
      message: 'Export request created successfully',
      exportId: result.rows[0].id,
      exportType: result.rows[0].export_type,
      status: result.rows[0].status,
      requestedAt: result.rows[0].requested_at,
    });
  } catch (error) {
    console.error('Request export error:', error);
    res.status(500).json({ error: 'Failed to create export request' });
  }
});

// Get export status
router.get('/export/:exportId', authenticateToken, async (req, res) => {
  try {
    const { exportId } = req.params;

    const query = `
      SELECT id, export_type, status, requested_at, completed_at, expires_at
      FROM data_exports
      WHERE id = $1 AND user_id = $2
    `;

    const result = await db.query(query, [exportId, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Export not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get export status error:', error);
    res.status(500).json({ error: 'Failed to get export status' });
  }
});

// Download export file
router.get('/export/:exportId/download', authenticateToken, async (req, res) => {
  try {
    const { exportId } = req.params;

    const query = `
      SELECT id, export_type, status, file_path, expires_at
      FROM data_exports
      WHERE id = $1 AND user_id = $2 AND status = 'completed'
    `;

    const result = await db.query(query, [exportId, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Export not found or not ready' });
    }

    const exportData = result.rows[0];

    // Check if export has expired
    if (new Date() > new Date(exportData.expires_at)) {
      return res.status(410).json({ error: 'Export has expired' });
    }

    // Check if file exists
    const filePath = exportData.file_path;
    if (!filePath) {
      return res.status(404).json({ error: 'Export file not found' });
    }

    try {
      const fileData = await fs.readFile(filePath);
      
      res.set({
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="data-export-${exportId}.json"`,
      });

      res.send(fileData);
    } catch (fileError) {
      console.error('File read error:', fileError);
      res.status(404).json({ error: 'Export file not available' });
    }
  } catch (error) {
    console.error('Download export error:', error);
    res.status(500).json({ error: 'Failed to download export' });
  }
});

// Get user's data summary (for transparency)
router.get('/data-summary', authenticateToken, async (req, res) => {
  try {
    // Get user data summary
    const userQuery = `
      SELECT 
        first_name, last_name, email, role, gdpr_consent, gdpr_consent_date,
        email_verified, last_login, created_at
      FROM users 
      WHERE id = $1
    `;

    const cardQuery = `
      SELECT COUNT(*) as card_count
      FROM business_cards 
      WHERE user_id = $1
    `;

    const analyticsQuery = `
      SELECT COUNT(*) as analytics_count
      FROM card_analytics ca
      JOIN business_cards bc ON ca.card_id = bc.id
      WHERE bc.user_id = $1
    `;

    const auditQuery = `
      SELECT COUNT(*) as audit_count
      FROM audit_logs 
      WHERE user_id = $1
    `;

    const sessionQuery = `
      SELECT COUNT(*) as active_sessions
      FROM sessions 
      WHERE user_id = $1 AND expires_at > NOW()
    `;

    const [userResult, cardResult, analyticsResult, auditResult, sessionResult] = await Promise.all([
      db.query(userQuery, [req.user.id]),
      db.query(cardQuery, [req.user.id]),
      db.query(analyticsQuery, [req.user.id]),
      db.query(auditQuery, [req.user.id]),
      db.query(sessionQuery, [req.user.id]),
    ]);

    res.json({
      personalData: userResult.rows[0],
      dataCounters: {
        businessCards: parseInt(cardResult.rows[0].card_count),
        analyticsEntries: parseInt(analyticsResult.rows[0].analytics_count),
        auditLogEntries: parseInt(auditResult.rows[0].audit_count),
        activeSessions: parseInt(sessionResult.rows[0].active_sessions),
      },
      dataRetention: {
        policy: 'Data is retained for as long as your account is active. You can request deletion at any time.',
        analyticsRetention: '2 years from creation date',
        auditLogRetention: '7 years for compliance purposes (anonymized after account deletion)',
      },
      rights: {
        access: 'You can access all your data through exports',
        rectification: 'You can update your data through your profile',
        erasure: 'You can delete your account and all associated data',
        portability: 'You can export your data in JSON format',
        restriction: 'You can restrict processing by revoking consent',
      },
    });
  } catch (error) {
    console.error('Get data summary error:', error);
    res.status(500).json({ error: 'Failed to get data summary' });
  }
});

// Async function to process data export
async function processDataExport(exportId, userId, exportType) {
  try {
    // Update status to processing
    await db.query('UPDATE data_exports SET status = $1 WHERE id = $2', ['processing', exportId]);

    let exportData = {};

    // Export user data
    if (exportType === 'full' || exportType === 'profile') {
      const userQuery = `
        SELECT u.*, o.name as organization_name
        FROM users u
        LEFT JOIN organizations o ON u.organization_id = o.id
        WHERE u.id = $1
      `;
      const userResult = await db.query(userQuery, [userId]);
      exportData.profile = userResult.rows[0];
    }

    // Export business cards
    if (exportType === 'full' || exportType === 'cards') {
      const cardsQuery = `
        SELECT bc.*, t.name as template_name
        FROM business_cards bc
        JOIN templates t ON bc.template_id = t.id
        WHERE bc.user_id = $1
        ORDER BY bc.created_at DESC
      `;
      const cardsResult = await db.query(cardsQuery, [userId]);
      exportData.businessCards = cardsResult.rows;
    }

    // Export analytics data
    if (exportType === 'full' || exportType === 'analytics') {
      const analyticsQuery = `
        SELECT ca.*, bc.title as card_title, bc.slug as card_slug
        FROM card_analytics ca
        JOIN business_cards bc ON ca.card_id = bc.id
        WHERE bc.user_id = $1
        ORDER BY ca.visited_at DESC
      `;
      const analyticsResult = await db.query(analyticsQuery, [userId]);
      exportData.analytics = analyticsResult.rows;
    }

    // Export audit logs
    if (exportType === 'full') {
      const auditQuery = `
        SELECT action, resource_type, resource_id, created_at, ip_address
        FROM audit_logs
        WHERE user_id = $1
        ORDER BY created_at DESC
      `;
      const auditResult = await db.query(auditQuery, [userId]);
      exportData.auditLogs = auditResult.rows;
    }

    // Add metadata
    exportData.metadata = {
      exportId,
      exportType,
      exportedAt: new Date().toISOString(),
      dataRetentionPolicy: 'This export contains all your personal data as of the export date.',
    };

    // Save to file
    const exportsDir = path.join(process.cwd(), 'exports');
    await fs.mkdir(exportsDir, { recursive: true });
    
    const fileName = `export-${exportId}.json`;
    const filePath = path.join(exportsDir, fileName);
    
    await fs.writeFile(filePath, JSON.stringify(exportData, null, 2));

    // Update export record
    await db.query(
      'UPDATE data_exports SET status = $1, file_path = $2, completed_at = NOW() WHERE id = $3',
      ['completed', filePath, exportId]
    );

    console.log(`Data export completed for user ${userId}, export ${exportId}`);
  } catch (error) {
    console.error('Process export error:', error);
    
    // Update status to failed
    await db.query('UPDATE data_exports SET status = $1 WHERE id = $2', ['failed', exportId]);
  }
}

// Clean up expired exports (could be run as a cron job)
router.post('/cleanup-exports', async (req, res) => {
  try {
    const expiredExports = await db.query(
      'SELECT file_path FROM data_exports WHERE expires_at < NOW() AND status = $1',
      ['completed']
    );

    // Delete files
    for (const exportRecord of expiredExports.rows) {
      if (exportRecord.file_path) {
        try {
          await fs.unlink(exportRecord.file_path);
        } catch (fileError) {
          console.error('Failed to delete export file:', fileError);
        }
      }
    }

    // Delete expired records
    const result = await db.query('DELETE FROM data_exports WHERE expires_at < NOW()');

    res.json({
      message: 'Cleanup completed',
      deletedCount: result.rowCount,
    });
  } catch (error) {
    console.error('Cleanup exports error:', error);
    res.status(500).json({ error: 'Failed to cleanup exports' });
  }
});

module.exports = router;