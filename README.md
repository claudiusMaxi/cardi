# CardFlow - Digital Business Card Platform

A modern, GDPR-compliant digital business card platform that allows users to create, customize, and share beautiful business cards online. Built with React, Node.js, and PostgreSQL, designed for seamless deployment.

![CardFlow Business Cards](https://via.placeholder.com/800x400/667eea/ffffff?text=CardFlow+Digital+Cards)

## ✨ Features

### 🎨 **8 Beautiful Templates**
- **Minimalist**: Clean and simple design with lots of white space
- **Corporate**: Professional blue/gray theme perfect for business
- **Creative**: Bold and colorful design with gradients
- **Dark Mode**: Elegant dark theme with neon accents
- **Glass Morphism**: Modern translucent effects
- **Classic**: Traditional business card layout
- **Tech**: Code-inspired design with terminal aesthetics
- **Nature**: Organic colors and shapes with natural elements

### 🔧 **Core Features**
- **QR Code Generation**: Automatically generate QR codes for easy sharing
- **Analytics & Insights**: Track views, unique visitors, and engagement
- **Custom URLs**: Create memorable slugs for your business cards
- **vCard Export**: Download contact information in standard format
- **Responsive Design**: Perfect display on all devices

### 👨‍💼 **Admin Features**
- **User Management**: Create, update, and manage user accounts
- **Bulk Operations**: Create multiple business cards at once
- **Analytics Dashboard**: System-wide usage statistics
- **Audit Logging**: Complete audit trail for compliance
- **Template Management**: Manage and update card templates

### 🛡️ **GDPR Compliance**
- **Data Consent Management**: Granular consent tracking
- **Right to Access**: Users can export all their data
- **Right to Deletion**: Complete account and data removal
- **Data Retention Policies**: Configurable retention periods
- **Audit Logging**: Complete audit trail for compliance
- **Privacy Controls**: Granular privacy settings

### 🏢 **Enterprise Ready**
- **On-Premise Deployment**: Full control over your data
- **Multi-Organization Support**: Separate organizations with admin controls
- **Role-Based Access Control**: Super admin, org admin, user, viewer roles
- **Docker Deployment**: Easy containerized deployment
- **Backup & Restore**: Automated backup solutions
- **Monitoring & Logging**: Comprehensive logging and monitoring

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for development)
- PostgreSQL 15+ (if running without Docker)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd cardi
```

### 2. Quick Setup (Recommended)
```bash
make quick-setup
```

This command will:
- Install all dependencies
- Build Docker containers
- Start all services
- Run database migrations
- Seed demo data

### 3. Manual Setup
If you prefer manual setup:

```bash
# Install dependencies
make install

# Start services
make start

# Run migrations and seed data
make migrate
make seed
```

### 4. Access the Application
- **Frontend**: https://localhost
- **Backend API**: https://localhost/api
- **Admin Panel**: https://localhost/admin

### 5. Demo Accounts
- **Super Admin**: admin@example.com / password123
- **Org Admin**: manager@example.com / password123
- **Regular User**: user@example.com / password123

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Nginx       │    │    Frontend     │    │    Backend      │
│  Load Balancer  │────│   React App     │────│   Node.js API   │
│   & SSL Term    │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐    ┌─────────────────┐
                       │     Redis       │────│   PostgreSQL    │
                       │     Cache       │    │    Database     │
                       └─────────────────┘    └─────────────────┘
```

### Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, JWT Authentication
- **Database**: PostgreSQL with Redis for caching
- **Deployment**: Docker, Docker Compose, Nginx
- **Monitoring**: Built-in logging and audit trails

## 📖 Documentation

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

#### Business Cards
- `GET /api/cards` - Get user's business cards
- `POST /api/cards` - Create new business card
- `GET /api/cards/:id` - Get specific business card
- `PUT /api/cards/:id` - Update business card
- `DELETE /api/cards/:id` - Delete business card
- `GET /api/cards/:id/analytics` - Get card analytics

#### Templates
- `GET /api/templates` - Get all templates
- `GET /api/templates/:id` - Get specific template
- `POST /api/templates/:id/preview` - Preview template

#### Public API
- `GET /api/public/card/:slug` - Get public business card
- `GET /api/public/cards/search` - Search public cards
- `GET /api/public/cards/trending` - Get trending cards
- `GET /api/public/card/:slug/vcard` - Download vCard

#### GDPR Compliance
- `POST /api/gdpr/consent` - Update consent preferences
- `POST /api/gdpr/export` - Request data export
- `GET /api/gdpr/export/:id` - Get export status
- `GET /api/gdpr/data-summary` - Get data summary

#### Admin Endpoints
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Manage users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/audit-logs` - View audit logs
- `GET /api/admin/analytics` - System analytics

### Database Schema

#### Core Tables
- `users` - User accounts and authentication
- `organizations` - Multi-tenant organization support
- `business_cards` - Business card data and settings
- `templates` - Card template definitions
- `card_analytics` - View tracking and analytics

#### GDPR & Compliance
- `audit_logs` - Complete audit trail
- `data_exports` - Data export requests
- `sessions` - User session management

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres123@db:5432/cardi_saas
POSTGRES_DB=cardi_saas
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres123

# Redis Configuration
REDIS_URL=redis://redis:6379

# JWT Configuration (CHANGE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# Application Configuration
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
PORT=3001

# Email Configuration (Configure for production)
SMTP_HOST=smtp.yourmailserver.com
SMTP_PORT=587
SMTP_USER=your-email@yourdomain.com
SMTP_PASS=your-email-password

# File Storage Configuration
UPLOAD_PATH=/app/uploads
MAX_FILE_SIZE=10485760

# GDPR Compliance Configuration
DATA_RETENTION_DAYS=2555  # 7 years
ANALYTICS_RETENTION_DAYS=730  # 2 years
```

### Docker Compose Override

For development, create `docker-compose.dev.yml`:

```yaml
version: '3.8'
services:
  backend:
    environment:
      NODE_ENV: development
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev

  frontend:
    environment:
      NODE_ENV: development
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm start
```

## 🚀 Deployment

### Production Deployment

1. **Prepare Environment**
   ```bash
   # Update environment variables
   cp .env.example .env
   # Edit .env with production values
   ```

2. **Deploy Application**
   ```bash
   make deploy-production
   ```

3. **Configure Domain and SSL**
   - Update nginx configuration with your domain
   - Install proper SSL certificates
   - Configure DNS records

4. **Set Up Monitoring**
   - Configure log rotation
   - Set up health checks
   - Monitor resource usage

### Security Checklist

- [ ] Change default passwords
- [ ] Update JWT secrets
- [ ] Configure proper SSL certificates
- [ ] Set up firewall rules
- [ ] Configure email settings
- [ ] Enable audit logging
- [ ] Set up backup procedures
- [ ] Configure monitoring
- [ ] Review GDPR settings
- [ ] Test backup/restore procedures

## 🛠️ Development

### Local Development Setup

1. **Install Dependencies**
   ```bash
   make install
   ```

2. **Start Development Environment**
   ```bash
   make dev
   ```

3. **Run Tests**
   ```bash
   make test
   ```

4. **Database Operations**
   ```bash
   make migrate    # Run migrations
   make seed       # Seed demo data
   make db-reset   # Reset database
   ```

### Available Make Commands

```bash
make help           # Show all available commands
make dev            # Start development environment
make build          # Build for production
make start          # Start production environment
make stop           # Stop all services
make logs           # View logs
make backup         # Create backup
make restore        # Restore from backup
make clean          # Clean up containers
make health         # Check service health
```

### Project Structure

```
cardi/
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── services/      # API services
├── backend/            # Node.js backend application
│   ├── src/
│   │   ├── routes/        # API route handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── database/      # Database utilities
│   │   └── services/      # Business logic
├── scripts/            # Deployment and utility scripts
├── nginx/              # Nginx configuration
└── docker-compose.yml  # Docker services configuration
```

## 📊 Monitoring & Maintenance

### Health Checks
```bash
make health          # Check all services
make monitor         # View resource usage
```

### Logs
```bash
make logs            # All services
make logs-backend    # Backend only
make logs-frontend   # Frontend only
make logs-db         # Database only
```

### Backups
```bash
make backup          # Create backup
make restore         # Restore from backup
```

Backups include:
- Complete database dump
- User uploads and files
- Configuration files
- Automatic cleanup of old backups

### Performance Monitoring

The application includes built-in monitoring:
- Request/response times
- Database query performance
- Memory and CPU usage
- User activity analytics
- Error tracking and logging

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Session management with Redis
- Rate limiting on all endpoints

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection with Content Security Policy
- CSRF protection
- Secure cookie handling

### GDPR Compliance
- Consent management system
- Data export functionality
- Right to deletion implementation
- Audit logging for all operations
- Data retention policies
- Privacy controls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure GDPR compliance
- Test with multiple templates

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Troubleshooting

### Common Issues

**Services won't start:**
```bash
make clean
make build
make start
```

**Database connection issues:**
```bash
make health
docker-compose logs db
```

**Permission issues:**
```bash
sudo chown -R $USER:$USER .
chmod +x scripts/*.sh
```

**Template not loading:**
```bash
make update-templates
```

### Getting Help

1. Check the logs: `make logs`
2. Verify service health: `make health`
3. Review the troubleshooting section
4. Check GitHub Issues
5. Review the documentation

### Performance Issues

- Monitor resource usage: `make monitor`
- Check database performance
- Review Redis cache hit rates
- Optimize queries if needed

## 🎯 Roadmap

### Upcoming Features
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Team collaboration features
- [ ] API rate limiting
- [ ] Advanced template editor
- [ ] Mobile app
- [ ] Integration APIs
- [ ] White-label solutions

### Version History
- **v1.0.0** - Initial release with core features
- **v1.1.0** - GDPR compliance and admin dashboard
- **v1.2.0** - Enhanced templates and analytics

---

**Built with ❤️ for the modern business professional**

For more information, visit our [website](https://your-domain.com) or check out the [documentation](https://docs.your-domain.com).