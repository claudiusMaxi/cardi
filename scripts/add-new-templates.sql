-- Add 12 new business card templates with professional and creative designs

-- 9. Executive Premium Template
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Executive Premium',
'Sophisticated design with gold accents and premium styling for executive professionals',
'<div class="card executive-premium">
    <div class="card-header">
        <div class="gold-accent"></div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="company">{{company}}</p>
    </div>
    <div class="card-body">
        <div class="contact-section">
            <div class="contact-item">
                <i class="icon email-icon"></i>
                <span>{{email}}</span>
            </div>
            <div class="contact-item">
                <i class="icon phone-icon"></i>
                <span>{{phone}}</span>
            </div>
            <div class="contact-item">
                <i class="icon web-icon"></i>
                <a href="{{website}}">{{website}}</a>
            </div>
        </div>
        <div class="social-section">
            <a href="{{linkedin}}" class="social-link linkedin">in</a>
            <a href="{{twitter}}" class="social-link twitter">𝕏</a>
        </div>
    </div>
    <div class="premium-footer">
        <div class="gold-line"></div>
    </div>
</div>',
'.executive-premium {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    color: #ffffff;
    max-width: 400px;
    margin: 0 auto;
    border-radius: 20px;
    overflow: hidden;
    position: relative;
    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    font-family: "Playfair Display", serif;
}
.executive-premium::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, #d4af37, #ffd700, #d4af37);
}
.executive-premium .card-header {
    padding: 3rem 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.executive-premium .gold-accent {
    width: 60px;
    height: 4px;
    background: linear-gradient(90deg, #d4af37, #ffd700);
    margin: 0 auto 1.5rem;
    border-radius: 2px;
}
.executive-premium .name {
    font-size: 2.2rem;
    font-weight: 700;
    margin: 0 0 0.5rem;
    background: linear-gradient(45deg, #ffffff, #d4af37);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}
.executive-premium .title {
    font-size: 1.1rem;
    color: #d4af37;
    margin: 0 0 0.25rem;
    font-weight: 500;
    letter-spacing: 0.5px;
}
.executive-premium .company {
    font-size: 1rem;
    color: #cccccc;
    margin: 0;
    opacity: 0.9;
}
.executive-premium .card-body {
    padding: 0 2.5rem 2.5rem;
}
.executive-premium .contact-section {
    margin-bottom: 2rem;
}
.executive-premium .contact-item {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
    font-size: 0.95rem;
}
.executive-premium .contact-item .icon {
    width: 20px;
    height: 20px;
    margin-right: 15px;
    background: linear-gradient(45deg, #d4af37, #ffd700);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}
.executive-premium .contact-item .icon::before {
    content: "●";
    color: #1a1a2e;
    font-size: 8px;
}
.executive-premium .contact-item a {
    color: #d4af37;
    text-decoration: none;
}
.executive-premium .social-section {
    display: flex;
    justify-content: center;
    gap: 1rem;
}
.executive-premium .social-link {
    width: 40px;
    height: 40px;
    border: 2px solid #d4af37;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    color: #d4af37;
    font-weight: bold;
    transition: all 0.3s ease;
}
.executive-premium .social-link:hover {
    background: #d4af37;
    color: #1a1a2e;
}
.executive-premium .premium-footer {
    padding: 1rem;
}
.executive-premium .gold-line {
    height: 2px;
    background: linear-gradient(90deg, transparent, #d4af37, #ffd700, #d4af37, transparent);
}',
true
);

-- 10. Medical Professional Template
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Medical Professional',
'Clean medical design with health symbols and appointment scheduling',
'<div class="card medical-professional">
    <div class="medical-header">
        <div class="medical-cross">✚</div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="specialty">{{company}}</p>
    </div>
    <div class="contact-grid">
        <div class="contact-item">
            <div class="contact-icon">📧</div>
            <div class="contact-info">
                <span class="label">Email</span>
                <span class="value">{{email}}</span>
            </div>
        </div>
        <div class="contact-item">
            <div class="contact-icon">📱</div>
            <div class="contact-info">
                <span class="label">Phone</span>
                <span class="value">{{phone}}</span>
            </div>
        </div>
        <div class="contact-item">
            <div class="contact-icon">🏥</div>
            <div class="contact-info">
                <span class="label">Clinic</span>
                <span class="value">{{address}}</span>
            </div>
        </div>
        <div class="contact-item">
            <div class="contact-icon">🌐</div>
            <div class="contact-info">
                <span class="label">Website</span>
                <a href="{{website}}" class="value link">Book Appointment</a>
            </div>
        </div>
    </div>
    <div class="medical-footer">
        <div class="hours">Available for consultations</div>
    </div>
</div>',
'.medical-professional {
    background: #ffffff;
    max-width: 400px;
    margin: 0 auto;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0,123,191,0.15);
    font-family: "Inter", sans-serif;
    border: 2px solid #e1f5fe;
}
.medical-professional .medical-header {
    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.medical-professional .medical-cross {
    width: 50px;
    height: 50px;
    background: #0277bd;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
    font-weight: bold;
    margin: 0 auto 1.5rem;
    box-shadow: 0 4px 12px rgba(2,119,189,0.3);
}
.medical-professional .name {
    font-size: 1.8rem;
    font-weight: 600;
    color: #01579b;
    margin: 0 0 0.5rem;
}
.medical-professional .title {
    font-size: 1.1rem;
    color: #0288d1;
    margin: 0 0 0.25rem;
    font-weight: 500;
}
.medical-professional .specialty {
    font-size: 0.95rem;
    color: #0277bd;
    margin: 0;
    font-weight: 400;
}
.medical-professional .contact-grid {
    padding: 2rem;
    display: grid;
    gap: 1.5rem;
}
.medical-professional .contact-item {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
}
.medical-professional .contact-icon {
    width: 40px;
    height: 40px;
    background: #e1f5fe;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    flex-shrink: 0;
}
.medical-professional .contact-info {
    flex: 1;
    display: flex;
    flex-direction: column;
}
.medical-professional .label {
    font-size: 0.8rem;
    color: #0277bd;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 0.25rem;
}
.medical-professional .value {
    font-size: 0.95rem;
    color: #333;
    line-height: 1.4;
}
.medical-professional .link {
    color: #0277bd;
    text-decoration: none;
    font-weight: 500;
}
.medical-professional .link:hover {
    text-decoration: underline;
}
.medical-professional .medical-footer {
    background: #f8f9fa;
    padding: 1rem 2rem;
    text-align: center;
    border-top: 1px solid #e1f5fe;
}
.medical-professional .hours {
    font-size: 0.9rem;
    color: #0277bd;
    font-weight: 500;
}',
true
);

-- 11. Legal Professional Template
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Legal Professional',
'Conservative design with legal symbols for attorneys and law firms',
'<div class="card legal-professional">
    <div class="legal-header">
        <div class="scales-icon">⚖️</div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="firm">{{company}}</p>
    </div>
    <div class="practice-areas">
        <div class="area-title">Practice Areas</div>
        <div class="areas-grid">
            <span class="area">Corporate Law</span>
            <span class="area">Litigation</span>
            <span class="area">Contract Law</span>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-row">
            <span class="contact-label">Email:</span>
            <span class="contact-value">{{email}}</span>
        </div>
        <div class="contact-row">
            <span class="contact-label">Phone:</span>
            <span class="contact-value">{{phone}}</span>
        </div>
        <div class="contact-row">
            <span class="contact-label">Office:</span>
            <span class="contact-value">{{address}}</span>
        </div>
    </div>
    <div class="legal-footer">
        <div class="bar-number">Licensed to Practice Law</div>
        <a href="{{website}}" class="consultation-btn">Schedule Consultation</a>
    </div>
</div>',
'.legal-professional {
    background: #ffffff;
    max-width: 420px;
    margin: 0 auto;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0,0,0,0.12);
    font-family: "Times New Roman", serif;
    border: 3px solid #1a365d;
}
.legal-professional .legal-header {
    background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
    color: white;
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.legal-professional .scales-icon {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}
.legal-professional .name {
    font-size: 1.9rem;
    font-weight: 700;
    margin: 0 0 0.5rem;
    letter-spacing: 0.5px;
}
.legal-professional .title {
    font-size: 1.1rem;
    margin: 0 0 0.5rem;
    opacity: 0.9;
    font-style: italic;
}
.legal-professional .firm {
    font-size: 1rem;
    margin: 0;
    opacity: 0.8;
    font-weight: 600;
}
.legal-professional .practice-areas {
    background: #f7fafc;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid #e2e8f0;
}
.legal-professional .area-title {
    font-size: 1rem;
    font-weight: 700;
    color: #1a365d;
    margin-bottom: 1rem;
    text-align: center;
}
.legal-professional .areas-grid {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    flex-wrap: wrap;
}
.legal-professional .area {
    background: #1a365d;
    color: white;
    padding: 0.4rem 0.8rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 500;
}
.legal-professional .contact-section {
    padding: 2rem;
}
.legal-professional .contact-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.8rem 0;
    border-bottom: 1px solid #e2e8f0;
}
.legal-professional .contact-row:last-child {
    border-bottom: none;
}
.legal-professional .contact-label {
    font-weight: 700;
    color: #1a365d;
    font-size: 0.9rem;
}
.legal-professional .contact-value {
    font-size: 0.9rem;
    color: #2d3748;
    text-align: right;
    flex: 1;
    margin-left: 1rem;
}
.legal-professional .legal-footer {
    background: #f7fafc;
    padding: 1.5rem 2rem;
    text-align: center;
    border-top: 1px solid #e2e8f0;
}
.legal-professional .bar-number {
    font-size: 0.8rem;
    color: #1a365d;
    margin-bottom: 1rem;
    font-style: italic;
}
.legal-professional .consultation-btn {
    background: #1a365d;
    color: white;
    padding: 0.8rem 1.5rem;
    border-radius: 6px;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.9rem;
    transition: background 0.3s ease;
}
.legal-professional .consultation-btn:hover {
    background: #2c5282;
}',
true
);

-- 12. Real Estate Agent Template
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Real Estate Agent',
'Property-focused design with listing links and market expertise',
'<div class="card real-estate">
    <div class="property-header">
        <div class="house-icon">🏠</div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="agency">{{company}}</p>
    </div>
    <div class="stats-section">
        <div class="stat">
            <div class="stat-number">200+</div>
            <div class="stat-label">Properties Sold</div>
        </div>
        <div class="stat">
            <div class="stat-number">15</div>
            <div class="stat-label">Years Experience</div>
        </div>
        <div class="stat">
            <div class="stat-number">98%</div>
            <div class="stat-label">Client Satisfaction</div>
        </div>
    </div>
    <div class="contact-info">
        <div class="info-item">
            <span class="icon">📱</span>
            <span class="text">{{phone}}</span>
        </div>
        <div class="info-item">
            <span class="icon">✉️</span>
            <span class="text">{{email}}</span>
        </div>
        <div class="info-item">
            <span class="icon">📍</span>
            <span class="text">{{address}}</span>
        </div>
    </div>
    <div class="cta-section">
        <a href="{{website}}" class="cta-btn primary">View My Listings</a>
        <a href="tel:{{phone}}" class="cta-btn secondary">Call Now</a>
    </div>
    <div class="specialty-footer">
        <span>Specializing in Residential & Commercial Properties</span>
    </div>
</div>',
'.real-estate {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    max-width: 400px;
    margin: 0 auto;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 15px 35px rgba(102,126,234,0.3);
    font-family: "Roboto", sans-serif;
    color: white;
}
.real-estate .property-header {
    padding: 2.5rem 2rem 1.5rem;
    text-align: center;
}
.real-estate .house-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
}
.real-estate .name {
    font-size: 2rem;
    font-weight: 700;
    margin: 0 0 0.5rem;
    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
}
.real-estate .title {
    font-size: 1.2rem;
    margin: 0 0 0.25rem;
    opacity: 0.9;
    font-weight: 500;
}
.real-estate .agency {
    font-size: 1rem;
    margin: 0;
    opacity: 0.8;
}
.real-estate .stats-section {
    display: flex;
    justify-content: space-around;
    padding: 1.5rem 1rem;
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    margin: 0 1rem;
    border-radius: 15px;
}
.real-estate .stat {
    text-align: center;
}
.real-estate .stat-number {
    font-size: 1.5rem;
    font-weight: 700;
    color: #ffd700;
    text-shadow: 0 1px 3px rgba(0,0,0,0.3);
}
.real-estate .stat-label {
    font-size: 0.7rem;
    margin-top: 0.25rem;
    opacity: 0.9;
    font-weight: 500;
}
.real-estate .contact-info {
    padding: 2rem;
}
.real-estate .info-item {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
    font-size: 0.95rem;
}
.real-estate .info-item .icon {
    width: 24px;
    margin-right: 12px;
    text-align: center;
}
.real-estate .cta-section {
    padding: 0 2rem 2rem;
    display: flex;
    gap: 1rem;
}
.real-estate .cta-btn {
    flex: 1;
    padding: 1rem;
    border-radius: 10px;
    text-decoration: none;
    text-align: center;
    font-weight: 600;
    font-size: 0.9rem;
    transition: all 0.3s ease;
}
.real-estate .cta-btn.primary {
    background: #ffd700;
    color: #333;
}
.real-estate .cta-btn.secondary {
    background: rgba(255,255,255,0.2);
    color: white;
    border: 2px solid rgba(255,255,255,0.3);
}
.real-estate .cta-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.2);
}
.real-estate .specialty-footer {
    background: rgba(0,0,0,0.2);
    padding: 1rem;
    text-align: center;
    font-size: 0.8rem;
    opacity: 0.9;
    font-style: italic;
}',
true
);

-- Template 5: Real Estate Agent
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Real Estate Agent',
'Professional real estate template with property focus and trust-building elements',
'<div class="card real-estate">
    <div class="header-section">
        <div class="agent-photo">
            <div class="photo-placeholder">{{photo_url}}</div>
            <div class="verification-badge">✓</div>
        </div>
        <div class="agent-info">
            <h2 class="agent-name">{{name}}</h2>
            <p class="agent-title">{{title}}</p>
            <p class="company-name">{{company}}</p>
        </div>
    </div>
    <div class="stats-section">
        <div class="stat">
            <div class="stat-number">{{properties_sold}}</div>
            <div class="stat-label">Properties Sold</div>
        </div>
        <div class="stat">
            <div class="stat-number">{{years_experience}}</div>
            <div class="stat-label">Years Experience</div>
        </div>
        <div class="stat">
            <div class="stat-number">{{avg_sale_days}}</div>
            <div class="stat-label">Avg. Sale Days</div>
        </div>
    </div>
    <div class="services-section">
        <h3>Services</h3>
        <div class="services-grid">
            <div class="service">🏠 Buying</div>
            <div class="service">💰 Selling</div>
            <div class="service">🏢 Commercial</div>
            <div class="service">📊 Market Analysis</div>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-item">
            <span class="contact-icon">📞</span>
            <span class="contact-text">{{phone}}</span>
        </div>
        <div class="contact-item">
            <span class="contact-icon">✉️</span>
            <span class="contact-text">{{email}}</span>
        </div>
        <div class="contact-item">
            <span class="contact-icon">🌐</span>
            <span class="contact-text">{{website}}</span>
        </div>
        <div class="contact-item">
            <span class="contact-icon">📍</span>
            <span class="contact-text">{{address}}</span>
        </div>
    </div>
    <div class="cta-section">
        <p class="cta-text">Ready to find your dream home?</p>
        <div class="cta-buttons">
            <a href="tel:{{phone}}" class="cta-btn primary">Call Now</a>
            <a href="{{property_search_url}}" class="cta-btn secondary">View Listings</a>
        </div>
    </div>
</div>',
'.real-estate {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    max-width: 420px;
    font-family: "Inter", sans-serif;
}
.real-estate .header-section {
    background: rgba(255,255,255,0.95);
    color: #2d3748;
    padding: 2rem;
    display: flex;
    align-items: center;
    gap: 1.5rem;
}
.real-estate .agent-photo {
    position: relative;
    flex-shrink: 0;
}
.real-estate .photo-placeholder {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    color: #718096;
    overflow: hidden;
}
.real-estate .verification-badge {
    position: absolute;
    bottom: -5px;
    right: -5px;
    background: #48bb78;
    color: white;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: bold;
}
.real-estate .agent-name {
    font-size: 1.4rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    color: #2d3748;
}
.real-estate .agent-title {
    font-size: 1rem;
    font-weight: 600;
    color: #667eea;
    margin: 0 0 0.3rem 0;
}
.real-estate .company-name {
    font-size: 0.9rem;
    color: #718096;
    margin: 0;
}
.real-estate .stats-section {
    background: rgba(255,255,255,0.1);
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-around;
    text-align: center;
}
.real-estate .stat {
    flex: 1;
}
.real-estate .stat-number {
    font-size: 1.5rem;
    font-weight: 700;
    color: white;
    margin-bottom: 0.3rem;
}
.real-estate .stat-label {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    font-weight: 500;
}
.real-estate .services-section {
    padding: 2rem;
}
.real-estate .services-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.real-estate .services-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8rem;
}
.real-estate .service {
    background: rgba(255,255,255,0.15);
    padding: 0.8rem;
    border-radius: 10px;
    text-align: center;
    font-size: 0.9rem;
    font-weight: 500;
}
.real-estate .contact-section {
    padding: 1.5rem 2rem;
    background: rgba(255,255,255,0.1);
}
.real-estate .contact-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.8rem 0;
    border-bottom: 1px solid rgba(255,255,255,0.1);
}
.real-estate .contact-item:last-child {
    border-bottom: none;
}
.real-estate .contact-icon {
    font-size: 1.2rem;
    width: 20px;
    text-align: center;
}
.real-estate .contact-text {
    font-size: 0.9rem;
    font-weight: 500;
}
.real-estate .cta-section {
    padding: 2rem;
    text-align: center;
    background: rgba(255,255,255,0.05);
}
.real-estate .cta-text {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 1.5rem 0;
}
.real-estate .cta-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
}
.real-estate .cta-btn {
    padding: 0.8rem 1.5rem;
    border-radius: 25px;
    font-weight: 600;
    font-size: 0.9rem;
    text-decoration: none;
    transition: transform 0.2s ease;
}
.real-estate .cta-btn:hover {
    transform: translateY(-2px);
}
.real-estate .cta-btn.primary {
    background: white;
    color: #667eea;
}
.real-estate .cta-btn.secondary {
    background: rgba(255,255,255,0.2);
    color: white;
    border: 1px solid rgba(255,255,255,0.3);
}',
true
);

-- Template 6: Freelancer/Creative
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Freelancer Creative',
'Vibrant and creative template perfect for freelancers, designers, and creative professionals',
'<div class="card freelancer-creative">
    <div class="header-section">
        <div class="profile-container">
            <div class="profile-image">
                <div class="image-placeholder">{{photo_url}}</div>
            </div>
            <div class="creative-elements">
                <div class="element element-1"></div>
                <div class="element element-2"></div>
                <div class="element element-3"></div>
            </div>
        </div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="tagline">{{tagline}}</p>
    </div>
    <div class="skills-section">
        <h3>Skills & Expertise</h3>
        <div class="skills-container">
            <span class="skill-tag">{{skill_1}}</span>
            <span class="skill-tag">{{skill_2}}</span>
            <span class="skill-tag">{{skill_3}}</span>
            <span class="skill-tag">{{skill_4}}</span>
            <span class="skill-tag">{{skill_5}}</span>
        </div>
    </div>
    <div class="portfolio-section">
        <h3>Recent Projects</h3>
        <div class="projects-grid">
            <div class="project-item">
                <div class="project-icon">🎨</div>
                <span class="project-name">{{project_1}}</span>
            </div>
            <div class="project-item">
                <div class="project-icon">💻</div>
                <span class="project-name">{{project_2}}</span>
            </div>
            <div class="project-item">
                <div class="project-icon">📱</div>
                <span class="project-name">{{project_3}}</span>
            </div>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-grid">
            <a href="mailto:{{email}}" class="contact-link">
                <span class="contact-icon">📧</span>
                <span class="contact-text">{{email}}</span>
            </a>
            <a href="{{portfolio_url}}" class="contact-link">
                <span class="contact-icon">🌐</span>
                <span class="contact-text">Portfolio</span>
            </a>
            <a href="{{linkedin_url}}" class="contact-link">
                <span class="contact-icon">💼</span>
                <span class="contact-text">LinkedIn</span>
            </a>
            <a href="tel:{{phone}}" class="contact-link">
                <span class="contact-icon">📞</span>
                <span class="contact-text">{{phone}}</span>
            </a>
        </div>
    </div>
    <div class="availability-section">
        <div class="availability-status {{availability_status}}">
            <div class="status-indicator"></div>
            <span class="status-text">{{availability_text}}</span>
        </div>
    </div>
</div>',
'.freelancer-creative {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
    color: white;
    border-radius: 25px;
    overflow: hidden;
    box-shadow: 0 25px 50px rgba(0,0,0,0.15);
    max-width: 400px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.freelancer-creative::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 20%, rgba(255,255,255,0.1) 0%, transparent 50%);
    pointer-events: none;
}
.freelancer-creative .header-section {
    padding: 2.5rem 2rem 2rem;
    text-align: center;
    position: relative;
}
.freelancer-creative .profile-container {
    position: relative;
    display: inline-block;
    margin-bottom: 1.5rem;
}
.freelancer-creative .profile-image {
    position: relative;
    z-index: 2;
}
.freelancer-creative .image-placeholder {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    margin: 0 auto;
    border: 3px solid rgba(255,255,255,0.3);
    overflow: hidden;
}
.freelancer-creative .creative-elements {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
}
.freelancer-creative .element {
    position: absolute;
    border-radius: 50%;
}
.freelancer-creative .element-1 {
    width: 20px;
    height: 20px;
    background: #f093fb;
    top: -5px;
    right: 10px;
    opacity: 0.7;
}
.freelancer-creative .element-2 {
    width: 15px;
    height: 15px;
    background: #ffeaa7;
    bottom: 10px;
    left: -5px;
    opacity: 0.8;
}
.freelancer-creative .element-3 {
    width: 25px;
    height: 25px;
    background: #74b9ff;
    top: 20px;
    left: -10px;
    opacity: 0.6;
}
.freelancer-creative .name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    background: linear-gradient(45deg, white, #f093fb);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}
.freelancer-creative .title {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 0.8rem 0;
    color: rgba(255,255,255,0.9);
}
.freelancer-creative .tagline {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.8);
    margin: 0;
    font-style: italic;
}
.freelancer-creative .skills-section {
    padding: 1.5rem 2rem;
    background: rgba(255,255,255,0.1);
}
.freelancer-creative .skills-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.freelancer-creative .skills-container {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: center;
}
.freelancer-creative .skill-tag {
    background: rgba(255,255,255,0.2);
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.2);
}
.freelancer-creative .portfolio-section {
    padding: 2rem;
}
.freelancer-creative .portfolio-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.freelancer-creative .projects-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.freelancer-creative .project-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    background: rgba(255,255,255,0.1);
    padding: 1rem;
    border-radius: 15px;
}
.freelancer-creative .project-icon {
    font-size: 1.5rem;
    width: 40px;
    height: 40px;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}
.freelancer-creative .project-name {
    font-size: 0.95rem;
    font-weight: 600;
}
.freelancer-creative .contact-section {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.freelancer-creative .contact-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
}
.freelancer-creative .contact-link {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1rem;
    background: rgba(255,255,255,0.1);
    border-radius: 12px;
    text-decoration: none;
    color: white;
    transition: transform 0.2s ease;
}
.freelancer-creative .contact-link:hover {
    transform: translateY(-2px);
    background: rgba(255,255,255,0.15);
}
.freelancer-creative .contact-icon {
    font-size: 1.1rem;
}
.freelancer-creative .contact-text {
    font-size: 0.85rem;
    font-weight: 600;
}
.freelancer-creative .availability-section {
    padding: 1.5rem 2rem;
    background: rgba(0,0,0,0.1);
    text-align: center;
}
.freelancer-creative .availability-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
}
.freelancer-creative .status-indicator {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #48bb78;
}
.freelancer-creative .availability-status.busy .status-indicator {
    background: #f56565;
}
.freelancer-creative .availability-status.limited .status-indicator {
    background: #ed8936;
}
.freelancer-creative .status-text {
    font-size: 0.9rem;
    font-weight: 600;
}',
true
);

-- Template 7: Academic/Professor
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Academic Scholar',
'Professional academic template for professors, researchers, and educational professionals',
'<div class="card academic-scholar">
    <div class="header-section">
        <div class="institution-logo">
            <div class="logo-placeholder">{{institution_logo}}</div>
        </div>
        <div class="academic-info">
            <h1 class="professor-name">{{name}}</h1>
            <p class="academic-title">{{title}}</p>
            <p class="department">{{department}}</p>
            <p class="institution">{{institution}}</p>
        </div>
        <div class="credentials">
            <span class="degree">{{highest_degree}}</span>
        </div>
    </div>
    <div class="research-section">
        <h3>Research Interests</h3>
        <div class="research-areas">
            <div class="research-tag">{{research_area_1}}</div>
            <div class="research-tag">{{research_area_2}}</div>
            <div class="research-tag">{{research_area_3}}</div>
        </div>
    </div>
    <div class="publications-section">
        <h3>Recent Publications</h3>
        <div class="publication-stats">
            <div class="stat">
                <div class="stat-number">{{publication_count}}</div>
                <div class="stat-label">Publications</div>
            </div>
            <div class="stat">
                <div class="stat-number">{{citation_count}}</div>
                <div class="stat-label">Citations</div>
            </div>
            <div class="stat">
                <div class="stat-number">{{h_index}}</div>
                <div class="stat-label">h-index</div>
            </div>
        </div>
    </div>
    <div class="courses-section">
        <h3>Teaching</h3>
        <div class="courses-list">
            <div class="course-item">
                <span class="course-code">{{course_code_1}}</span>
                <span class="course-name">{{course_name_1}}</span>
            </div>
            <div class="course-item">
                <span class="course-code">{{course_code_2}}</span>
                <span class="course-name">{{course_name_2}}</span>
            </div>
        </div>
    </div>
    <div class="contact-section">
        <div class="office-hours">
            <h4>Office Hours</h4>
            <p class="hours-text">{{office_hours}}</p>
        </div>
        <div class="contact-details">
            <div class="contact-row">
                <span class="contact-label">Email:</span>
                <span class="contact-value">{{email}}</span>
            </div>
            <div class="contact-row">
                <span class="contact-label">Office:</span>
                <span class="contact-value">{{office_location}}</span>
            </div>
            <div class="contact-row">
                <span class="contact-label">Phone:</span>
                <span class="contact-value">{{phone}}</span>
            </div>
            <div class="contact-row">
                <span class="contact-label">ORCID:</span>
                <span class="contact-value">{{orcid_id}}</span>
            </div>
        </div>
    </div>
    <div class="links-section">
        <a href="{{google_scholar_url}}" class="academic-link">Google Scholar</a>
        <a href="{{researchgate_url}}" class="academic-link">ResearchGate</a>
        <a href="{{personal_website}}" class="academic-link">Personal Website</a>
    </div>
</div>',
'.academic-scholar {
    background: #ffffff;
    color: #2d3748;
    border-radius: 15px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    max-width: 450px;
    font-family: "Georgia", serif;
    border: 2px solid #e2e8f0;
}
.academic-scholar .header-section {
    background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
    color: white;
    padding: 2rem;
    text-align: center;
    position: relative;
}
.academic-scholar .institution-logo {
    margin-bottom: 1rem;
}
.academic-scholar .logo-placeholder {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    margin: 0 auto;
    border: 1px solid rgba(255,255,255,0.3);
    overflow: hidden;
}
.academic-scholar .professor-name {
    font-size: 1.6rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    font-family: "Inter", sans-serif;
}
.academic-scholar .academic-title {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 0.3rem 0;
    color: rgba(255,255,255,0.9);
}
.academic-scholar .department {
    font-size: 0.95rem;
    margin: 0 0 0.3rem 0;
    color: rgba(255,255,255,0.8);
    font-style: italic;
}
.academic-scholar .institution {
    font-size: 0.9rem;
    margin: 0 0 1rem 0;
    color: rgba(255,255,255,0.7);
}
.academic-scholar .credentials {
    position: absolute;
    top: 1rem;
    right: 1rem;
}
.academic-scholar .degree {
    background: rgba(255,255,255,0.2);
    padding: 0.4rem 0.8rem;
    border-radius: 15px;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.3);
}
.academic-scholar .research-section {
    padding: 2rem;
    background: #f7fafc;
}
.academic-scholar .research-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    color: #1a365d;
    text-align: center;
}
.academic-scholar .research-areas {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    justify-content: center;
}
.academic-scholar .research-tag {
    background: #e2e8f0;
    color: #2d3748;
    padding: 0.6rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 500;
    border: 1px solid #cbd5e0;
}
.academic-scholar .publications-section {
    padding: 2rem;
}
.academic-scholar .publications-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    color: #1a365d;
    text-align: center;
}
.academic-scholar .publication-stats {
    display: flex;
    justify-content: space-around;
    text-align: center;
}
.academic-scholar .stat {
    flex: 1;
}
.academic-scholar .stat-number {
    font-size: 1.8rem;
    font-weight: 700;
    color: #1a365d;
    margin-bottom: 0.3rem;
    font-family: "Inter", sans-serif;
}
.academic-scholar .stat-label {
    font-size: 0.85rem;
    color: #718096;
    font-weight: 500;
}
.academic-scholar .courses-section {
    padding: 2rem;
    background: #f7fafc;
}
.academic-scholar .courses-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    color: #1a365d;
    text-align: center;
}
.academic-scholar .courses-list {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}
.academic-scholar .course-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.8rem;
    background: white;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}
.academic-scholar .course-code {
    font-family: "Inter", monospace;
    font-weight: 700;
    color: #1a365d;
    background: #e2e8f0;
    padding: 0.3rem 0.6rem;
    border-radius: 4px;
    font-size: 0.8rem;
    min-width: 80px;
    text-align: center;
}
.academic-scholar .course-name {
    font-size: 0.9rem;
    color: #2d3748;
}
.academic-scholar .contact-section {
    padding: 2rem;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
}
.academic-scholar .office-hours h4 {
    font-size: 1rem;
    font-weight: 700;
    margin: 0 0 0.8rem 0;
    color: #1a365d;
}
.academic-scholar .hours-text {
    font-size: 0.9rem;
    color: #2d3748;
    margin: 0;
    line-height: 1.4;
}
.academic-scholar .contact-details {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}
.academic-scholar .contact-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.academic-scholar .contact-label {
    font-weight: 600;
    color: #1a365d;
    font-size: 0.85rem;
}
.academic-scholar .contact-value {
    font-size: 0.85rem;
    color: #2d3748;
    text-align: right;
    flex: 1;
    margin-left: 1rem;
}
.academic-scholar .links-section {
    padding: 1.5rem 2rem 2rem;
    display: flex;
    gap: 1rem;
    justify-content: center;
    background: #f7fafc;
    border-top: 1px solid #e2e8f0;
}
.academic-scholar .academic-link {
    padding: 0.6rem 1.2rem;
    background: #1a365d;
    color: white;
    text-decoration: none;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 600;
    transition: background-color 0.2s ease;
}
.academic-scholar .academic-link:hover {
    background: #2c5282;
}',
true
);

-- Template 8: Artist/Designer
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Artist Portfolio',
'Creative and artistic template perfect for visual artists, designers, and creative professionals',
'<div class="card artist-portfolio">
    <div class="header-section">
        <div class="artist-photo">
            <div class="photo-frame">
                <div class="photo-placeholder">{{photo_url}}</div>
                <div class="paint-splash splash-1"></div>
                <div class="paint-splash splash-2"></div>
            </div>
        </div>
        <div class="artist-info">
            <h1 class="artist-name">{{name}}</h1>
            <p class="artist-type">{{artist_type}}</p>
            <p class="artist-motto">{{motto}}</p>
        </div>
    </div>
    <div class="medium-section">
        <h3>Medium & Style</h3>
        <div class="medium-tags">
            <span class="medium-tag paint">{{medium_1}}</span>
            <span class="medium-tag digital">{{medium_2}}</span>
            <span class="medium-tag mixed">{{medium_3}}</span>
        </div>
    </div>
    <div class="gallery-section">
        <h3>Featured Works</h3>
        <div class="gallery-grid">
            <div class="artwork-item">
                <div class="artwork-thumb">{{artwork_1_image}}</div>
                <p class="artwork-title">{{artwork_1_title}}</p>
            </div>
            <div class="artwork-item">
                <div class="artwork-thumb">{{artwork_2_image}}</div>
                <p class="artwork-title">{{artwork_2_title}}</p>
            </div>
            <div class="artwork-item">
                <div class="artwork-thumb">{{artwork_3_image}}</div>
                <p class="artwork-title">{{artwork_3_title}}</p>
            </div>
            <div class="artwork-item">
                <div class="artwork-thumb">{{artwork_4_image}}</div>
                <p class="artwork-title">{{artwork_4_title}}</p>
            </div>
        </div>
    </div>
    <div class="exhibition-section">
        <h3>Recent Exhibitions</h3>
        <div class="exhibitions-list">
            <div class="exhibition-item">
                <div class="exhibition-year">{{exhibition_1_year}}</div>
                <div class="exhibition-details">
                    <p class="exhibition-name">{{exhibition_1_name}}</p>
                    <p class="exhibition-venue">{{exhibition_1_venue}}</p>
                </div>
            </div>
            <div class="exhibition-item">
                <div class="exhibition-year">{{exhibition_2_year}}</div>
                <div class="exhibition-details">
                    <p class="exhibition-name">{{exhibition_2_name}}</p>
                    <p class="exhibition-venue">{{exhibition_2_venue}}</p>
                </div>
            </div>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-methods">
            <a href="mailto:{{email}}" class="contact-method">
                <div class="contact-icon email-icon">📧</div>
                <span class="contact-text">{{email}}</span>
            </a>
            <a href="{{instagram_url}}" class="contact-method">
                <div class="contact-icon instagram-icon">📷</div>
                <span class="contact-text">Instagram</span>
            </a>
            <a href="{{portfolio_website}}" class="contact-method">
                <div class="contact-icon website-icon">🎨</div>
                <span class="contact-text">Portfolio</span>
            </a>
            <a href="tel:{{phone}}" class="contact-method">
                <div class="contact-icon phone-icon">📞</div>
                <span class="contact-text">{{phone}}</span>
            </a>
        </div>
    </div>
    <div class="commission-section">
        <div class="commission-status">
            <span class="status-indicator {{commission_status}}"></span>
            <span class="status-text">{{commission_text}}</span>
        </div>
    </div>
</div>',
'.artist-portfolio {
    background: linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #48dbfb 100%);
    color: white;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0,0,0,0.15);
    max-width: 420px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.artist-portfolio::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 30% 80%, rgba(255,255,255,0.1) 0%, transparent 60%);
    pointer-events: none;
}
.artist-portfolio .header-section {
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.artist-portfolio .artist-photo {
    margin-bottom: 1.5rem;
    display: inline-block;
    position: relative;
}
.artist-portfolio .photo-frame {
    position: relative;
    display: inline-block;
}
.artist-portfolio .photo-placeholder {
    width: 120px;
    height: 120px;
    border-radius: 15px;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    border: 3px solid rgba(255,255,255,0.4);
    transform: rotate(-2deg);
    overflow: hidden;
}
.artist-portfolio .paint-splash {
    position: absolute;
    border-radius: 50%;
    opacity: 0.7;
}
.artist-portfolio .splash-1 {
    width: 30px;
    height: 30px;
    background: #ff6b6b;
    top: -10px;
    right: -15px;
}
.artist-portfolio .splash-2 {
    width: 25px;
    height: 25px;
    background: #feca57;
    bottom: -10px;
    left: -10px;
}
.artist-portfolio .artist-name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
.artist-portfolio .artist-type {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 0.8rem 0;
    color: rgba(255,255,255,0.9);
}
.artist-portfolio .artist-motto {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.8);
    margin: 0;
    font-style: italic;
    text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
}
.artist-portfolio .medium-section {
    padding: 1.5rem 2rem;
    background: rgba(255,255,255,0.1);
}
.artist-portfolio .medium-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.artist-portfolio .medium-tags {
    display: flex;
    justify-content: center;
    gap: 0.8rem;
    flex-wrap: wrap;
}
.artist-portfolio .medium-tag {
    padding: 0.6rem 1.2rem;
    border-radius: 25px;
    font-size: 0.85rem;
    font-weight: 600;
    border: 2px solid rgba(255,255,255,0.3);
}
.artist-portfolio .medium-tag.paint {
    background: rgba(255, 107, 107, 0.3);
}
.artist-portfolio .medium-tag.digital {
    background: rgba(72, 219, 251, 0.3);
}
.artist-portfolio .medium-tag.mixed {
    background: rgba(254, 202, 87, 0.3);
}
.artist-portfolio .gallery-section {
    padding: 2rem;
}
.artist-portfolio .gallery-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.artist-portfolio .gallery-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
}
.artist-portfolio .artwork-item {
    text-align: center;
}
.artist-portfolio .artwork-thumb {
    width: 100%;
    height: 80px;
    background: rgba(255,255,255,0.2);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    margin-bottom: 0.5rem;
    border: 1px solid rgba(255,255,255,0.3);
    overflow: hidden;
}
.artist-portfolio .artwork-title {
    font-size: 0.8rem;
    font-weight: 600;
    margin: 0;
    color: rgba(255,255,255,0.9);
}
.artist-portfolio .exhibition-section {
    padding: 2rem;
    background: rgba(255,255,255,0.1);
}
.artist-portfolio .exhibition-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.artist-portfolio .exhibitions-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.artist-portfolio .exhibition-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(255,255,255,0.1);
    border-radius: 10px;
}
.artist-portfolio .exhibition-year {
    font-size: 1.2rem;
    font-weight: 700;
    color: #feca57;
    min-width: 50px;
}
.artist-portfolio .exhibition-name {
    font-size: 0.9rem;
    font-weight: 600;
    margin: 0 0 0.3rem 0;
}
.artist-portfolio .exhibition-venue {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    margin: 0;
}
.artist-portfolio .contact-section {
    padding: 2rem;
}
.artist-portfolio .contact-methods {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
}
.artist-portfolio .contact-method {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1rem;
    background: rgba(255,255,255,0.15);
    border-radius: 12px;
    text-decoration: none;
    color: white;
    transition: transform 0.2s ease;
}
.artist-portfolio .contact-method:hover {
    transform: translateY(-2px);
}
.artist-portfolio .contact-icon {
    width: 35px;
    height: 35px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    background: rgba(255,255,255,0.2);
}
.artist-portfolio .contact-text {
    font-size: 0.85rem;
    font-weight: 600;
}
.artist-portfolio .commission-section {
    padding: 1.5rem 2rem;
    background: rgba(0,0,0,0.2);
    text-align: center;
}
.artist-portfolio .commission-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
}
.artist-portfolio .status-indicator {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #48bb78;
}
.artist-portfolio .commission-status.closed .status-indicator {
    background: #f56565;
}
.artist-portfolio .commission-status.limited .status-indicator {
    background: #ed8936;
}
.artist-portfolio .status-text {
    font-size: 0.9rem;
    font-weight: 600;
}',
true
);

-- Template 9: Photographer
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Photographer Pro',
'Professional photography template with gallery showcase and booking features',
'<div class="card photographer-pro">
    <div class="hero-section">
        <div class="camera-icon">📸</div>
        <div class="photographer-info">
            <h1 class="photographer-name">{{name}}</h1>
            <p class="photography-style">{{photography_style}}</p>
            <p class="experience">{{years_experience}} Years Experience</p>
        </div>
        <div class="featured-badge">Featured</div>
    </div>
    <div class="portfolio-preview">
        <h3>Portfolio Highlights</h3>
        <div class="photo-grid">
            <div class="photo-item main">
                <div class="photo-thumb">{{featured_image_1}}</div>
                <div class="photo-overlay">{{featured_title_1}}</div>
            </div>
            <div class="photo-item">
                <div class="photo-thumb">{{featured_image_2}}</div>
                <div class="photo-overlay">{{featured_title_2}}</div>
            </div>
            <div class="photo-item">
                <div class="photo-thumb">{{featured_image_3}}</div>
                <div class="photo-overlay">{{featured_title_3}}</div>
            </div>
        </div>
    </div>
    <div class="services-section">
        <h3>Photography Services</h3>
        <div class="services-list">
            <div class="service-item">
                <div class="service-icon">👰</div>
                <div class="service-details">
                    <span class="service-name">{{service_1}}</span>
                    <span class="service-price">from {{price_1}}</span>
                </div>
            </div>
            <div class="service-item">
                <div class="service-icon">🎉</div>
                <div class="service-details">
                    <span class="service-name">{{service_2}}</span>
                    <span class="service-price">from {{price_2}}</span>
                </div>
            </div>
            <div class="service-item">
                <div class="service-icon">👨‍👩‍👧‍👦</div>
                <div class="service-details">
                    <span class="service-name">{{service_3}}</span>
                    <span class="service-price">from {{price_3}}</span>
                </div>
            </div>
        </div>
    </div>
    <div class="achievements-section">
        <div class="achievement">
            <div class="achievement-number">{{photos_taken}}</div>
            <div class="achievement-label">Photos Taken</div>
        </div>
        <div class="achievement">
            <div class="achievement-number">{{happy_clients}}</div>
            <div class="achievement-label">Happy Clients</div>
        </div>
        <div class="achievement">
            <div class="achievement-number">{{awards}}</div>
            <div class="achievement-label">Awards</div>
        </div>
    </div>
    <div class="contact-booking">
        <div class="contact-info">
            <div class="contact-item">
                <span class="contact-icon">📞</span>
                <span class="contact-detail">{{phone}}</span>
            </div>
            <div class="contact-item">
                <span class="contact-icon">📧</span>
                <span class="contact-detail">{{email}}</span>
            </div>
            <div class="contact-item">
                <span class="contact-icon">📍</span>
                <span class="contact-detail">{{location}}</span>
            </div>
        </div>
        <div class="booking-cta">
            <a href="{{booking_url}}" class="book-now-btn">Book Session</a>
            <a href="{{portfolio_url}}" class="view-portfolio-btn">View Full Portfolio</a>
        </div>
    </div>
</div>',
'.photographer-pro {
    background: linear-gradient(135deg, #2c3e50 0%, #34495e 50%, #2c3e50 100%);
    color: white;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 25px 50px rgba(0,0,0,0.2);
    max-width: 420px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.photographer-pro::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 70% 30%, rgba(255,255,255,0.05) 0%, transparent 70%);
    pointer-events: none;
}
.photographer-pro .hero-section {
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
    background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
}
.photographer-pro .camera-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.9;
}
.photographer-pro .photographer-name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
.photographer-pro .photography-style {
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
    color: #f39c12;
}
.photographer-pro .experience {
    font-size: 0.9rem;
    color: rgba(255,255,255,0.8);
    margin: 0;
}
.photographer-pro .featured-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: #e74c3c;
    color: white;
    padding: 0.4rem 0.8rem;
    border-radius: 15px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
}
.photographer-pro .portfolio-preview {
    padding: 2rem;
}
.photographer-pro .portfolio-preview h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
    color: #f39c12;
}
.photographer-pro .photo-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 0.8rem;
    height: 200px;
}
.photographer-pro .photo-item {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
}
.photographer-pro .photo-item.main {
    grid-row: 1 / 3;
}
.photographer-pro .photo-thumb {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #34495e, #2c3e50);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.6);
    position: relative;
    overflow: hidden;
}
.photographer-pro .photo-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0,0,0,0.7));
    color: white;
    padding: 1rem 0.8rem 0.8rem;
    font-size: 0.8rem;
    font-weight: 600;
}
.photographer-pro .services-section {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.photographer-pro .services-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
    color: #f39c12;
}
.photographer-pro .services-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.photographer-pro .service-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(255,255,255,0.08);
    border-radius: 12px;
    border-left: 4px solid #f39c12;
}
.photographer-pro .service-icon {
    font-size: 1.5rem;
    width: 40px;
    text-align: center;
}
.photographer-pro .service-details {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.photographer-pro .service-name {
    font-size: 0.95rem;
    font-weight: 600;
}
.photographer-pro .service-price {
    font-size: 0.9rem;
    color: #f39c12;
    font-weight: 600;
}
.photographer-pro .achievements-section {
    padding: 2rem;
    display: flex;
    justify-content: space-around;
    text-align: center;
    background: rgba(0,0,0,0.1);
}
.photographer-pro .achievement {
    flex: 1;
}
.photographer-pro .achievement-number {
    font-size: 1.8rem;
    font-weight: 700;
    color: #f39c12;
    margin-bottom: 0.3rem;
}
.photographer-pro .achievement-label {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    font-weight: 500;
}
.photographer-pro .contact-booking {
    padding: 2rem;
}
.photographer-pro .contact-info {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    margin-bottom: 2rem;
}
.photographer-pro .contact-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.8rem;
    background: rgba(255,255,255,0.05);
    border-radius: 8px;
}
.photographer-pro .contact-icon {
    font-size: 1.1rem;
    width: 25px;
    text-align: center;
    color: #f39c12;
}
.photographer-pro .contact-detail {
    font-size: 0.9rem;
    font-weight: 500;
}
.photographer-pro .booking-cta {
    display: flex;
    gap: 1rem;
    justify-content: center;
}
.photographer-pro .book-now-btn {
    flex: 1;
    background: #f39c12;
    color: white;
    padding: 1rem;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    text-align: center;
    transition: background-color 0.2s ease;
}
.photographer-pro .book-now-btn:hover {
    background: #e67e22;
}
.photographer-pro .view-portfolio-btn {
    flex: 1;
    background: rgba(255,255,255,0.1);
    color: white;
    padding: 1rem;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    text-align: center;
    border: 1px solid rgba(255,255,255,0.2);
    transition: background-color 0.2s ease;
}
.photographer-pro .view-portfolio-btn:hover {
    background: rgba(255,255,255,0.15);
}',
true
);