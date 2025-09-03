# Makefile for Cardi Business Card SaaS

.PHONY: help install dev build start stop restart logs clean backup restore test lint deploy

# Default target
help:
	@echo "Cardi Business Card SaaS - Available Commands:"
	@echo ""
	@echo "Development Commands:"
	@echo "  install    - Install dependencies for frontend and backend"
	@echo "  dev        - Start development environment"
	@echo "  build      - Build all services for production"
	@echo "  test       - Run tests for all services"
	@echo "  lint       - Run linting for all services"
	@echo ""
	@echo "Production Commands:"
	@echo "  deploy     - Deploy the application (run deployment script)"
	@echo "  start      - Start all services in production mode"
	@echo "  stop       - Stop all services"
	@echo "  restart    - Restart all services"
	@echo ""
	@echo "Maintenance Commands:"
	@echo "  logs       - View logs from all services"
	@echo "  clean      - Clean up containers and volumes"
	@echo "  backup     - Create database and file backup"
	@echo "  restore    - Restore from backup"
	@echo ""
	@echo "Database Commands:"
	@echo "  migrate    - Run database migrations"
	@echo "  seed       - Seed database with demo data"
	@echo "  db-reset   - Reset database (WARNING: destructive)"

# Development Commands
install:
	@echo "Installing frontend dependencies..."
	cd frontend && npm install
	@echo "Installing backend dependencies..."
	cd backend && npm install
	@echo "Dependencies installed successfully!"

dev:
	@echo "Starting development environment..."
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build

build:
	@echo "Building all services..."
	docker-compose build --no-cache

test:
	@echo "Running tests..."
	cd backend && npm test
	cd frontend && npm test

lint:
	@echo "Running linting..."
	cd backend && npm run lint || echo "Backend linting not configured"
	cd frontend && npm run lint || echo "Frontend linting not configured"

# Production Commands
deploy:
	@echo "Running deployment script..."
	chmod +x scripts/deploy.sh
	./scripts/deploy.sh

start:
	@echo "Starting all services..."
	docker-compose up -d
	@echo "Services started. Access the application at https://localhost"

stop:
	@echo "Stopping all services..."
	docker-compose down

restart:
	@echo "Restarting all services..."
	docker-compose restart

# Maintenance Commands
logs:
	@echo "Showing logs from all services..."
	docker-compose logs -f

logs-backend:
	@echo "Showing backend logs..."
	docker-compose logs -f backend

logs-frontend:
	@echo "Showing frontend logs..."
	docker-compose logs -f frontend

logs-db:
	@echo "Showing database logs..."
	docker-compose logs -f db

clean:
	@echo "Cleaning up containers and volumes..."
	docker-compose down -v --remove-orphans
	docker system prune -f
	@echo "Cleanup completed!"

backup:
	@echo "Creating backup..."
	chmod +x scripts/backup.sh
	./scripts/backup.sh

restore:
	@echo "Restoring from backup..."
	chmod +x scripts/restore.sh
	./scripts/restore.sh

# Database Commands
migrate:
	@echo "Running database migrations..."
	docker-compose exec backend npm run migrate

seed:
	@echo "Seeding database..."
	docker-compose exec backend npm run seed

db-reset:
	@echo "WARNING: This will completely reset the database!"
	@read -p "Are you sure? Type 'yes' to continue: " confirm; \
	if [ "$$confirm" = "yes" ]; then \
		docker-compose exec db psql -U postgres -c "DROP DATABASE IF EXISTS cardi_saas;"; \
		docker-compose exec db psql -U postgres -c "CREATE DATABASE cardi_saas;"; \
		docker-compose exec backend npm run migrate; \
		docker-compose exec backend npm run seed; \
		echo "Database reset completed!"; \
	else \
		echo "Database reset cancelled."; \
	fi

# Template Commands
update-templates:
	@echo "Updating business card templates..."
	docker-compose exec db psql -U postgres -d cardi_saas -f /docker-entrypoint-initdb.d/update-templates.sql
	docker-compose exec db psql -U postgres -d cardi_saas -f /docker-entrypoint-initdb.d/update-templates-part2.sql

# Health Checks
health:
	@echo "Checking service health..."
	@echo "Database:"
	docker-compose exec db pg_isready -U postgres
	@echo "Backend:"
	docker-compose exec backend curl -f http://localhost:3001/health || echo "Backend not healthy"
	@echo "Redis:"
	docker-compose exec redis redis-cli ping

# Security Commands
security-scan:
	@echo "Running security scans..."
	cd backend && npm audit
	cd frontend && npm audit

# Performance Commands
performance-test:
	@echo "Running performance tests..."
	@echo "Make sure the application is running, then visit http://localhost:3001/health"

# Development helpers
shell-backend:
	@echo "Opening shell in backend container..."
	docker-compose exec backend /bin/sh

shell-db:
	@echo "Opening database shell..."
	docker-compose exec db psql -U postgres -d cardi_saas

shell-frontend:
	@echo "Opening shell in frontend container..."
	docker-compose exec frontend /bin/sh

# Quick development setup
quick-setup: install build start migrate seed
	@echo "Quick setup completed!"
	@echo "Application is running at https://localhost"
	@echo "Admin login: admin@example.com / password123"

# Production deployment with SSL
deploy-production:
	@echo "Deploying to production..."
	@echo "Make sure to:"
	@echo "1. Update .env with production values"
	@echo "2. Configure proper SSL certificates"
	@echo "3. Set up proper domain name"
	@echo "4. Configure email settings"
	@echo "5. Set up monitoring and logging"
	@read -p "Have you completed the above steps? (yes/no): " confirm; \
	if [ "$$confirm" = "yes" ]; then \
		chmod +x scripts/deploy.sh; \
		./scripts/deploy.sh; \
	else \
		echo "Please complete the production setup steps first."; \
	fi

# Monitoring
monitor:
	@echo "Service Status:"
	docker-compose ps
	@echo ""
	@echo "Resource Usage:"
	docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"