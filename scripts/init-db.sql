-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enum types
CREATE TYPE user_role AS ENUM ('super_admin', 'org_admin', 'user', 'viewer');
CREATE TYPE audit_action AS ENUM ('create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'consent');

-- Organizations table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users table  
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'user',
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    gdpr_consent BOOLEAN DEFAULT FALSE,
    gdpr_consent_date TIMESTAMP WITH TIME ZONE,
    data_retention_until TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP WITH TIME ZONE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates table
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    html_structure TEXT NOT NULL,
    css_styles TEXT NOT NULL,
    preview_image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Business cards table
CREATE TABLE business_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_id UUID NOT NULL REFERENCES templates(id),
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(200),
    data JSONB NOT NULL DEFAULT '{}',
    qr_code VARCHAR(255),
    is_public BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    analytics_enabled BOOLEAN DEFAULT FALSE,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Card analytics table
CREATE TABLE card_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    card_id UUID NOT NULL REFERENCES business_cards(id) ON DELETE CASCADE,
    visitor_ip INET,
    user_agent TEXT,
    referrer VARCHAR(500),
    country VARCHAR(2),
    city VARCHAR(100),
    visited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs for GDPR compliance
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    resource_type VARCHAR(50),
    resource_id VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table for managing user sessions
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- GDPR data exports table
CREATE TABLE data_exports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    export_type VARCHAR(50) NOT NULL, -- 'full', 'cards', 'analytics'
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    file_path VARCHAR(500),
    expires_at TIMESTAMP WITH TIME ZONE,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization ON users(organization_id);
CREATE INDEX idx_business_cards_user ON business_cards(user_id);
CREATE INDEX idx_business_cards_slug ON business_cards(slug);
CREATE INDEX idx_business_cards_template ON business_cards(template_id);
CREATE INDEX idx_card_analytics_card ON card_analytics(card_id);
CREATE INDEX idx_card_analytics_visited ON card_analytics(visited_at);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(refresh_token);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_business_cards_updated_at BEFORE UPDATE ON business_cards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default organization
INSERT INTO organizations (name) VALUES ('Default Organization');

-- Insert default templates (we'll populate these later with actual designs)
INSERT INTO templates (name, description, html_structure, css_styles, preview_image) VALUES 
('Minimalist', 'Clean and simple design with lots of white space', '<div class="card minimalist">{{content}}</div>', '.minimalist { background: white; padding: 2rem; }', '/templates/minimalist.jpg'),
('Corporate', 'Professional business template', '<div class="card corporate">{{content}}</div>', '.corporate { background: #1e40af; color: white; }', '/templates/corporate.jpg'),
('Creative', 'Bold and colorful design', '<div class="card creative">{{content}}</div>', '.creative { background: linear-gradient(45deg, #ff6b6b, #4ecdc4); }', '/templates/creative.jpg'),
('Dark Mode', 'Elegant dark theme', '<div class="card dark">{{content}}</div>', '.dark { background: #1a1a1a; color: #ffffff; }', '/templates/dark.jpg'),
('Glass Morphism', 'Modern translucent effects', '<div class="card glass">{{content}}</div>', '.glass { backdrop-filter: blur(10px); background: rgba(255,255,255,0.1); }', '/templates/glass.jpg'),
('Classic', 'Traditional business card layout', '<div class="card classic">{{content}}</div>', '.classic { background: #f8f9fa; border: 1px solid #dee2e6; }', '/templates/classic.jpg'),
('Tech', 'Code-inspired design', '<div class="card tech">{{content}}</div>', '.tech { background: #000; color: #00ff00; font-family: monospace; }', '/templates/tech.jpg'),
('Nature', 'Organic colors and shapes', '<div class="card nature">{{content}}</div>', '.nature { background: linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%); }', '/templates/nature.jpg');