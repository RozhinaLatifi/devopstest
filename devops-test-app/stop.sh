#!/bin/bash

echo "================================================"
echo "  Stopping DevOps Skills Testing Platform"
echo "================================================"
echo ""

# Stop containers
docker-compose down

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Application stopped successfully"
    echo ""
    echo "To remove all data: docker-compose down -v"
    echo "To restart: ./start.sh or docker-compose up"
else
    echo ""
    echo "❌ Error stopping the application"
    exit 1
fi

