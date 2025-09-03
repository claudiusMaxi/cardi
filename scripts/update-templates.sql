-- Update templates with professional designs
-- Delete existing templates first
DELETE FROM templates;

-- Insert professional templates
INSERT INTO templates (name, description, html_structure, css_styles, preview_image, is_active) VALUES 

-- 1. Minimalist Template
('minimalist', 'Clean and simple design with elegant typography', 
'<div class="business-card minimalist-card">
  <div class="card-content">
    <div class="name-section">
      <h1 class="name">{{name}}</h1>
      <p class="title">{{title}}</p>
      <p class="company">{{company}}</p>
    </div>
    <div class="contact-section">
      <div class="contact-item">
        <span class="icon">📧</span>
        <span class="text">{{email}}</span>
      </div>
      {{#if phone}}
      <div class="contact-item">
        <span class="icon">📱</span>
        <span class="text">{{phone}}</span>
      </div>
      {{/if}}
      {{#if website}}
      <div class="contact-item">
        <span class="icon">🌐</span>
        <span class="text">{{website}}</span>
      </div>
      {{/if}}
    </div>
    {{#if bio}}
    <div class="bio-section">
      <p class="bio">{{bio}}</p>
    </div>
    {{/if}}
  </div>
</div>',
'.business-card {
  width: 350px;
  height: 200px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.minimalist-card {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e9ecef;
}
.card-content {
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.name-section .name {
  font-size: 24px;
  font-weight: 600;
  color: #212529;
  margin: 0 0 4px 0;
}
.name-section .title {
  font-size: 14px;
  color: #6c757d;
  margin: 0 0 2px 0;
}
.name-section .company {
  font-size: 14px;
  color: #495057;
  margin: 0 0 16px 0;
  font-weight: 500;
}
.contact-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.contact-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #495057;
}
.contact-item .icon {
  font-size: 14px;
}
.bio-section {
  margin-top: 12px;
}
.bio {
  font-size: 12px;
  color: #6c757d;
  line-height: 1.4;
  margin: 0;
}', '/templates/minimalist.jpg', true),

-- 2. Corporate Template
('corporate', 'Professional business template with company focus',
'<div class="business-card corporate-card">
  <div class="card-header">
    <div class="company-info">
      <h2 class="company">{{company}}</h2>
    </div>
  </div>
  <div class="card-body">
    <div class="personal-info">
      <h1 class="name">{{name}}</h1>
      <p class="title">{{title}}</p>
    </div>
    <div class="contact-grid">
      <div class="contact-item">
        <strong>Email:</strong> {{email}}
      </div>
      {{#if phone}}
      <div class="contact-item">
        <strong>Phone:</strong> {{phone}}
      </div>
      {{/if}}
      {{#if website}}
      <div class="contact-item">
        <strong>Web:</strong> {{website}}
      </div>
      {{/if}}
    </div>
  </div>
</div>',
'.corporate-card {
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
  color: white;
  position: relative;
}
.corporate-card::before {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  width: 100px;
  height: 100px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  transform: translate(50%, -50%);
}
.card-header {
  padding: 16px 24px 8px 24px;
  border-bottom: 1px solid rgba(255,255,255,0.2);
}
.company {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.card-body {
  padding: 16px 24px;
}
.personal-info {
  margin-bottom: 16px;
}
.name {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 4px 0;
}
.title {
  font-size: 14px;
  color: rgba(255,255,255,0.9);
  margin: 0;
}
.contact-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.contact-item {
  font-size: 12px;
  color: rgba(255,255,255,0.95);
}
.contact-item strong {
  color: rgba(255,255,255,0.7);
  font-weight: 500;
  min-width: 50px;
  display: inline-block;
}', '/templates/corporate.jpg', true),

-- 3. Creative Template
('creative', 'Bold and colorful design for creative professionals',
'<div class="business-card creative-card">
  <div class="creative-bg"></div>
  <div class="card-content">
    <div class="main-info">
      <h1 class="name">{{name}}</h1>
      <p class="title">{{title}}</p>
      <p class="company">{{company}}</p>
    </div>
    <div class="contact-info">
      <div class="contact-row">
        <span class="label">Email</span>
        <span class="value">{{email}}</span>
      </div>
      {{#if phone}}
      <div class="contact-row">
        <span class="label">Phone</span>
        <span class="value">{{phone}}</span>
      </div>
      {{/if}}
      {{#if website}}
      <div class="contact-row">
        <span class="label">Web</span>
        <span class="value">{{website}}</span>
      </div>
      {{/if}}
    </div>
  </div>
</div>',
'.creative-card {
  background: linear-gradient(45deg, #ff6b6b 0%, #4ecdc4 50%, #45b7d1 100%);
  position: relative;
  overflow: hidden;
}
.creative-bg {
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: float 6s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: rotate(0deg) translate(-10px, -10px); }
  50% { transform: rotate(180deg) translate(10px, 10px); }
}
.card-content {
  position: relative;
  z-index: 2;
  padding: 24px;
  color: white;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.main-info .name {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
.main-info .title {
  font-size: 14px;
  font-weight: 500;
  margin: 0 0 4px 0;
  opacity: 0.95;
}
.main-info .company {
  font-size: 14px;
  margin: 0;
  opacity: 0.9;
  font-weight: 600;
}
.contact-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.contact-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  background: rgba(255,255,255,0.15);
  padding: 4px 8px;
  border-radius: 4px;
  backdrop-filter: blur(10px);
}
.contact-row .label {
  font-weight: 500;
  opacity: 0.8;
}
.contact-row .value {
  font-weight: 600;
}', '/templates/creative.jpg', true),

-- 4. Dark Template
('dark', 'Elegant dark theme with modern aesthetics',
'<div class="business-card dark-card">
  <div class="card-glow"></div>
  <div class="card-content">
    <div class="header-section">
      <h1 class="name">{{name}}</h1>
      <div class="accent-line"></div>
      <p class="title">{{title}}</p>
    </div>
    <div class="company-section">
      <p class="company">{{company}}</p>
    </div>
    <div class="footer-section">
      <div class="contact-grid">
        <span class="contact">{{email}}</span>
        {{#if phone}}<span class="contact">{{phone}}</span>{{/if}}
        {{#if website}}<span class="contact">{{website}}</span>{{/if}}
      </div>
    </div>
  </div>
</div>',
'.dark-card {
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  color: #ffffff;
  position: relative;
  border: 1px solid #333;
}
.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(124, 58, 237, 0.1) 0%, transparent 50%);
  pointer-events: none;
}
.card-content {
  position: relative;
  z-index: 2;
  padding: 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.header-section .name {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #ffffff;
}
.accent-line {
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #7c3aed, #3b82f6);
  margin-bottom: 8px;
}
.header-section .title {
  font-size: 14px;
  color: #a1a1aa;
  margin: 0;
  font-weight: 400;
}
.company-section .company {
  font-size: 16px;
  color: #e4e4e7;
  margin: 0;
  font-weight: 600;
}
.contact-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.contact {
  font-size: 12px;
  color: #a1a1aa;
  font-family: "SF Mono", Monaco, "Cascadia Code", monospace;
  background: rgba(255,255,255,0.05);
  padding: 4px 8px;
  border-radius: 4px;
  border-left: 2px solid #7c3aed;
}', '/templates/dark.jpg', true),

-- 5. Tech Template
('tech', 'Terminal-inspired design for developers',
'<div class="business-card tech-card">
  <div class="terminal-header">
    <div class="terminal-buttons">
      <span class="btn btn-red"></span>
      <span class="btn btn-yellow"></span>
      <span class="btn btn-green"></span>
    </div>
    <div class="terminal-title">business_card.json</div>
  </div>
  <div class="terminal-body">
    <div class="code-line">
      <span class="key">"name"</span>: <span class="string">"{{name}}"</span>,
    </div>
    <div class="code-line">
      <span class="key">"title"</span>: <span class="string">"{{title}}"</span>,
    </div>
    <div class="code-line">
      <span class="key">"company"</span>: <span class="string">"{{company}}"</span>,
    </div>
    <div class="code-line">
      <span class="key">"email"</span>: <span class="string">"{{email}}"</span>{{#if phone}},{{/if}}
    </div>
    {{#if phone}}
    <div class="code-line">
      <span class="key">"phone"</span>: <span class="string">"{{phone}}"</span>{{#if website}},{{/if}}
    </div>
    {{/if}}
    {{#if website}}
    <div class="code-line">
      <span class="key">"website"</span>: <span class="string">"{{website}}"</span>
    </div>
    {{/if}}
  </div>
</div>',
'.tech-card {
  background: #0d1117;
  color: #00ff41;
  font-family: "SF Mono", Monaco, "Cascadia Code", "JetBrains Mono", Consolas, monospace;
  border: 1px solid #30363d;
  border-radius: 6px;
  overflow: hidden;
}
.terminal-header {
  background: #161b22;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #30363d;
}
.terminal-buttons {
  display: flex;
  gap: 6px;
}
.btn {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.btn-red { background: #ff5f57; }
.btn-yellow { background: #ffbd2e; }
.btn-green { background: #28ca42; }
.terminal-title {
  font-size: 12px;
  color: #7d8590;
}
.terminal-body {
  padding: 16px;
  font-size: 13px;
  line-height: 1.5;
}
.code-line {
  margin: 2px 0;
  padding-left: 16px;
  position: relative;
}
.code-line::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 1px;
  background: #00ff41;
}
.key {
  color: #79c0ff;
}
.string {
  color: #a5d6ff;
}', '/templates/tech.jpg', true);