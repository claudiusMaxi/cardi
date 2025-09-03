const db = require('../database/db');

const auditLogger = async (req, res, next) => {
  // Skip audit logging for health checks and static files
  if (req.path === '/health' || req.path.startsWith('/uploads')) {
    return next();
  }

  const originalSend = res.send;
  const originalJson = res.json;
  
  let responseBody;
  let oldValues;
  let newValues;

  // Store original values for UPDATE operations
  if (req.method === 'PUT' || req.method === 'PATCH') {
    try {
      const resourceId = req.params.id;
      if (resourceId && req.path.includes('/cards/')) {
        const result = await db.query('SELECT * FROM business_cards WHERE id = $1', [resourceId]);
        if (result.rows.length > 0) {
          oldValues = result.rows[0];
        }
      }
    } catch (error) {
      console.error('Error storing old values for audit:', error);
    }
  }

  // Capture response data
  res.send = function(data) {
    responseBody = data;
    originalSend.call(this, data);
  };

  res.json = function(data) {
    responseBody = data;
    originalJson.call(this, data);
  };

  // Continue with the request
  const startTime = Date.now();
  
  res.on('finish', async () => {
    try {
      // Only log certain actions
      const shouldLog = shouldAuditRequest(req, res);
      
      if (!shouldLog) return;

      const action = getAuditAction(req);
      const resourceType = getResourceType(req);
      const resourceId = getResourceId(req);
      
      // For create/update operations, capture new values
      if ((req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') && 
          res.statusCode < 400 && responseBody) {
        try {
          const parsed = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;
          if (parsed && parsed.id) {
            newValues = parsed;
          }
        } catch (e) {
          // Ignore parsing errors
        }
      }

      const auditData = {
        user_id: req.user ? req.user.id : null,
        action,
        resource_type: resourceType,
        resource_id: resourceId,
        old_values: oldValues ? JSON.stringify(oldValues) : null,
        new_values: newValues ? JSON.stringify(newValues) : null,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('User-Agent'),
      };

      await logAuditEvent(auditData);
    } catch (error) {
      console.error('Audit logging error:', error);
    }
  });

  next();
};

function shouldAuditRequest(req, res) {
  // Skip GET requests unless they're data exports
  if (req.method === 'GET' && !req.path.includes('/export')) {
    return false;
  }

  // Skip successful health checks
  if (req.path === '/health' && res.statusCode < 400) {
    return false;
  }

  // Log authentication events
  if (req.path.includes('/auth/')) {
    return true;
  }

  // Log GDPR-related requests
  if (req.path.includes('/gdpr/')) {
    return true;
  }

  // Log admin actions
  if (req.path.includes('/admin/')) {
    return true;
  }

  // Log data modification requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return true;
  }

  return false;
}

function getAuditAction(req) {
  if (req.path.includes('/auth/login')) return 'login';
  if (req.path.includes('/auth/logout')) return 'logout';
  if (req.path.includes('/gdpr/export')) return 'export';
  if (req.path.includes('/gdpr/consent')) return 'consent';

  switch (req.method) {
    case 'POST': return 'create';
    case 'GET': return 'read';
    case 'PUT':
    case 'PATCH': return 'update';
    case 'DELETE': return 'delete';
    default: return 'unknown';
  }
}

function getResourceType(req) {
  if (req.path.includes('/users')) return 'user';
  if (req.path.includes('/cards')) return 'business_card';
  if (req.path.includes('/templates')) return 'template';
  if (req.path.includes('/auth')) return 'auth';
  if (req.path.includes('/gdpr')) return 'gdpr';
  return 'unknown';
}

function getResourceId(req) {
  const id = req.params.id || req.params.cardId || req.params.userId;
  if (id) return id;
  
  // For login/logout, use user email if available
  if (req.body && req.body.email) {
    return req.body.email;
  }
  
  return null;
}

async function logAuditEvent(auditData) {
  const query = `
    INSERT INTO audit_logs (user_id, action, resource_type, resource_id, old_values, new_values, ip_address, user_agent)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
  `;
  
  const values = [
    auditData.user_id,
    auditData.action,
    auditData.resource_type,
    auditData.resource_id,
    auditData.old_values,
    auditData.new_values,
    auditData.ip_address,
    auditData.user_agent,
  ];

  await db.query(query, values);
}

module.exports = auditLogger;