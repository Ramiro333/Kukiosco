#!/bin/bash
# Fix database script for KUKIOSCO

echo "=== KUKIOSCO Database Fix Script ==="

# Stop the application if running
echo "Stopping application..."
pkill -f "spring-boot" 2>/dev/null || true

# Backup and delete old database
if [ -f "kiosco.db" ]; then
    echo "Backing up old database..."
    cp kiosco.db kiosco.db.backup.$(date +%s)
    echo "Deleting old database..."
    rm kiosco.db
fi

# Delete Hibernate lock files
rm -f kiosco.db.lock 2>/dev/null || true
rm -f kiosco.db.shm 2>/dev/null || true
rm -f kiosco.db.wal 2>/dev/null || true

echo "Database cleaned!"
echo ""
echo "To restart the application, run:"
echo "  cd backend"
echo "  export JAVA_HOME=/path/to/jdk21"
echo "  mvn spring-boot:run"
