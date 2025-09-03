-- Insert default templates
INSERT INTO templates (id, name, description, html_structure, css_styles, preview_image, is_active, created_at, updated_at)
VALUES 
(
  '550e8400-e29b-41d4-a716-446655440001',
  'Professional',
  'A clean, professional business card template',
  '<div class="card-container">
    <div class="card-header">
      <h1 class="name">{{name}}</h1>
      <p class="title">{{title}}</p>
      <p class="company">{{company}}</p>
    </div>
    <div class="card-body">
      <div class="contact-info">
        <p class="email"><i class="icon-email"></i> {{email}}</p>
        <p class="phone"><i class="icon-phone"></i> {{phone}}</p>
        <p class="website"><i class="icon-web"></i> {{website}}</p>
      </div>
    </div>
  </div>',
  '.card-container { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
  .card-header { text-align: center; margin-bottom: 20px; }
  .name { font-size: 24px; font-weight: bold; color: #333; margin: 0; }
  .title { font-size: 16px; color: #666; margin: 5px 0; }
  .company { font-size: 14px; color: #999; }
  .contact-info p { margin: 10px 0; color: #555; }',
  'https://via.placeholder.com/300x200',
  true,
  NOW(),
  NOW()
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  'Modern',
  'A modern, colorful business card template',
  '<div class="modern-card">
    <div class="modern-header">
      <div class="name-section">
        <h2>{{name}}</h2>
        <span class="position">{{title}}</span>
      </div>
    </div>
    <div class="modern-content">
      <div class="info-row">
        <span class="label">Company:</span>
        <span class="value">{{company}}</span>
      </div>
      <div class="info-row">
        <span class="label">Email:</span>
        <span class="value">{{email}}</span>
      </div>
      <div class="info-row">
        <span class="label">Phone:</span>
        <span class="value">{{phone}}</span>
      </div>
    </div>
  </div>',
  '.modern-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 15px; color: white; }
  .modern-header { border-bottom: 2px solid rgba(255,255,255,0.3); padding-bottom: 15px; margin-bottom: 20px; }
  .name-section h2 { margin: 0; font-size: 28px; }
  .position { font-size: 16px; opacity: 0.9; }
  .info-row { display: flex; justify-content: space-between; margin: 10px 0; }
  .label { font-weight: bold; opacity: 0.8; }
  .value { text-align: right; }',
  'https://via.placeholder.com/300x200',
  true,
  NOW(),
  NOW()
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  'Minimal',
  'A minimalist business card template',
  '<div class="minimal-card">
    <h3 class="minimal-name">{{name}}</h3>
    <p class="minimal-title">{{title}} at {{company}}</p>
    <div class="minimal-contact">
      <a href="mailto:{{email}}">{{email}}</a>
      <span class="separator">•</span>
      <a href="tel:{{phone}}">{{phone}}</a>
    </div>
  </div>',
  '.minimal-card { background: #f8f9fa; padding: 30px; border-left: 4px solid #007bff; }
  .minimal-name { margin: 0 0 10px 0; font-size: 22px; color: #212529; }
  .minimal-title { margin: 0 0 20px 0; color: #6c757d; font-size: 14px; }
  .minimal-contact { font-size: 13px; }
  .minimal-contact a { color: #007bff; text-decoration: none; }
  .separator { margin: 0 10px; color: #dee2e6; }',
  'https://via.placeholder.com/300x200',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (id) DO NOTHING;