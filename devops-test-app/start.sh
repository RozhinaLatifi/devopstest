#!/bin/bash

echo "================================================"
echo "  DevOps Skills Testing Platform (CSV Edition)"
echo "================================================"
echo ""
echo "✨ Lightweight • Simple • No Database Required"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: Docker Compose is not installed."
    exit 1
fi

echo "✓ Docker is running"
echo "✓ Docker Compose is available"
echo ""
echo "📄 Using CSV file storage (no database needed!)"
echo ""
echo "Building and starting containers..."
echo ""

# Build and start containers
docker-compose up --build -d

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "  ✅ Application started successfully!"
    echo "================================================"
    echo ""
    echo "📱 Access the application at:"
    echo "   Main Application: http://localhost"
    echo "   Admin Panel:      http://localhost/admin"
    echo "   Backend API:      http://localhost:4000"
    echo ""
    echo "🔐 Admin Login:"
    echo "   Username: admin"
    echo "   Password: admin123"
    echo "   ⚠️  Change these in production!"
    echo ""
    echo "🎯 Pre-loaded DevOps Tests:"
    echo "   1. Docker Fundamentals"
    echo "   2. Kubernetes Basics"
    echo "   3. CI/CD Pipeline Knowledge"
    echo "   4. Linux System Administration"
    echo "   5. Git and Version Control"
    echo ""
    echo "📁 Data stored in: backend/data/ (CSV files)"
    echo ""
    echo "📊 View logs: docker-compose logs -f"
    echo "🛑 Stop app:  docker-compose down"
    echo ""
    
    echo "Waiting for services..."
    sleep 3
    
    # Check if services are healthy
    if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
        echo "✓ Backend is ready"
    else
        echo "⚠ Backend is starting... (wait a few seconds)"
    fi
    
    echo ""
    echo "🚀 Ready! Open http://localhost in your browser"
    echo ""
    echo "💡 Pro tip: All data is in simple CSV files!"
    echo "   You can edit backend/data/*.csv directly"
else
    echo ""
    echo "❌ Error starting the application"
    echo "Check logs with: docker-compose logs"
    exit 1
fi
