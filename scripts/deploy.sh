#!/bin/bash

# Cardi Business Card SaaS Deployment Script
# This script sets up the complete application stack

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker and Docker Compose are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Dependencies check passed"
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p nginx/ssl
    mkdir -p backend/uploads
    mkdir -p backend/exports
    mkdir -p logs
    
    print_success "Directories created"
}

# Generate SSL certificates for development
generate_ssl_certs() {
    print_status "Generating SSL certificates for development..."
    
    if [ ! -f nginx/ssl/cert.pem ] || [ ! -f nginx/ssl/key.pem ]; then
        openssl req -x509 -newkey rsa:4096 -keyout nginx/ssl/key.pem -out nginx/ssl/cert.pem -days 365 -nodes -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
        print_success "SSL certificates generated"
    else
        print_warning "SSL certificates already exist, skipping generation"
    fi
}

# Set up environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    if [ ! -f .env ]; then
        cat > .env << EOF
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres123@db:5432/cardi_saas
POSTGRES_DB=cardi_saas
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres123

# Redis Configuration
REDIS_URL=redis://redis:6379

# JWT Configuration (CHANGE IN PRODUCTION)
JWT_SECRET=your-super-secret-jwt-key-change-in-production-$(openssl rand -hex 32)
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production-$(openssl rand -hex 32)

# Application Configuration
NODE_ENV=production
FRONTEND_URL=https://localhost
PORT=3001

# Email Configuration (Configure for production)
SMTP_HOST=localhost
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# File Storage
UPLOAD_PATH=/app/uploads
MAX_FILE_SIZE=10485760

# GDPR Compliance
DATA_RETENTION_DAYS=2555  # 7 years
ANALYTICS_RETENTION_DAYS=730  # 2 years
EOF
        print_success "Environment file created"
    else
        print_warning "Environment file already exists, skipping creation"
    fi
}

# Build and start services
start_services() {
    print_status "Building and starting services..."
    
    # Pull latest images
    docker-compose pull
    
    # Build custom images
    docker-compose build --no-cache
    
    # Start services
    docker-compose up -d
    
    print_success "Services started"
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    # Wait for database
    until docker-compose exec -T db pg_isready -U postgres; do
        print_status "Waiting for database..."
        sleep 2
    done
    
    # Wait for backend
    until docker-compose exec -T backend curl -f http://localhost:3001/health; do
        print_status "Waiting for backend..."
        sleep 2
    done
    
    print_success "All services are ready"
}

# Run database migrations and seed data
setup_database() {
    print_status "Setting up database..."
    
    # Run migrations
    docker-compose exec -T backend npm run migrate
    
    # Seed initial data
    docker-compose exec -T backend npm run seed
    
    print_success "Database setup completed"
}

# Create initial admin user
create_admin_user() {
    print_status "Creating initial admin user..."
    
    read -p "Enter admin email: " admin_email
    read -s -p "Enter admin password: " admin_password
    echo
    
    docker-compose exec -T backend node -e "
    const bcrypt = require('bcrypt');
    const db = require('./src/database/db');
    
    async function createAdmin() {
        try {
            const passwordHash = await bcrypt.hash('$admin_password', 12);
            const orgResult = await db.query('SELECT id FROM organizations ORDER BY created_at LIMIT 1');
            const organizationId = orgResult.rows[0]?.id;
            
            const result = await db.query(
                'INSERT INTO users (email, password_hash, first_name, last_name, role, organization_id, gdpr_consent, gdpr_consent_date) VALUES (\$1, \$2, \$3, \$4, \$5, \$6, true, NOW()) ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role RETURNING email',
                ['$admin_email', passwordHash, 'Admin', 'User', 'super_admin', organizationId]
            );
            console.log('Admin user created:', result.rows[0].email);
        } catch (error) {
            console.error('Error creating admin:', error);
        }
        process.exit(0);
    }
    
    createAdmin();
    "
    
    print_success "Admin user created"
}

# Display deployment information
show_deployment_info() {
    print_success "Deployment completed successfully!"
    echo
    echo "=== DEPLOYMENT INFORMATION ==="
    echo "Frontend URL: https://localhost"
    echo "Backend API: https://localhost/api"
    echo "Admin Panel: https://localhost/admin"
    echo
    echo "Services:"
    echo "- Frontend: Running on port 3000"
    echo "- Backend: Running on port 3001" 
    echo "- Database: Running on port 5432"
    echo "- Redis: Running on port 6379"
    echo "- Nginx: Running on ports 80, 443"
    echo
    echo "=== IMPORTANT SECURITY NOTES ==="
    print_warning "1. Change default passwords in production!"
    print_warning "2. Update JWT secrets in .env file!"
    print_warning "3. Configure proper SSL certificates for production!"
    print_warning "4. Set up proper email configuration!"
    print_warning "5. Configure firewall rules!"
    echo
    echo "=== USEFUL COMMANDS ==="
    echo "View logs: docker-compose logs -f [service-name]"
    echo "Stop services: docker-compose down"
    echo "Restart services: docker-compose restart"
    echo "Backup database: ./scripts/backup.sh"
    echo "Update templates: docker-compose exec -T backend psql -d \$DATABASE_URL -f /app/scripts/update-templates.sql"
}

# Main deployment function
main() {
    echo "=== CARDI BUSINESS CARD SAAS DEPLOYMENT ==="
    echo "This script will deploy the complete application stack."
    echo
    
    read -p "Do you want to continue? (y/N): " confirm
    if [[ ! $confirm =~ ^[Yy]$ ]]; then
        echo "Deployment cancelled."
        exit 0
    fi
    
    check_dependencies
    create_directories
    generate_ssl_certs
    setup_environment
    start_services
    wait_for_services
    setup_database
    create_admin_user
    show_deployment_info
}

# Run main function
main "$@"