
#!/bin/bash

# ============================================================
# NovaMart - Local PC : Development Environment Startup Script
# ============================================================
# Purpose:
#   Install dependencies and start the React frontend and
#   all 9 Node.js backend microservices for local development
#   and testing.
#
# Frontend:
#   - React + Vite
#
# Backend:
#   - 9 independent Node.js + Express microservices
#
# Usage:
#   bash run.sh
#
# Requirements:
#   - Node.js and npm
#   - Git Bash / Bash shell
#   - PostgreSQL, MongoDB and Memurai running
#
# Note:
#   This script is intended for local development and testing,
#   not production deployment.
# ============================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

FRONTEND="frontend-react"
BACKEND="backend-nodejs-microservices"

SERVICES=(
    "backend-auth-service"
    "backend-user-profile-service"
    "backend-seller-profile-service"
    "backend-product-service"
    "backend-cart-service"
    "backend-checkout-service"
    "backend-payment-service"
    "backend-order-history-service"
    "backend-notification-service"
)

echo ""
echo "=========================================="
echo "       NovaMart Development Startup"
echo "=========================================="

# ------------------------------------------------------------
# Start React Frontend
# ------------------------------------------------------------

echo ""
echo "Installing Frontend Dependencies..."

cd "$ROOT_DIR/$FRONTEND" || exit 1

npm install || {
    echo "Frontend installation failed!"
    exit 1
}

echo "Starting React Frontend..."

(
    cd "$ROOT_DIR/$FRONTEND" &&
    npm run dev
) &

# ------------------------------------------------------------
# Install and Start Backend Microservices
# ------------------------------------------------------------

for SERVICE in "${SERVICES[@]}"; do

    SERVICE_PATH="$ROOT_DIR/$BACKEND/$SERVICE"

    echo ""
    echo "=========================================="
    echo "Installing: $SERVICE"
    echo "=========================================="

    if [ ! -f "$SERVICE_PATH/package.json" ]; then
        echo "ERROR: package.json not found in $SERVICE_PATH"
        continue
    fi

    (
        cd "$SERVICE_PATH" || exit 1

        npm install || {
            echo "Installation failed: $SERVICE"
            exit 1
        }

        echo "Starting: $SERVICE"
        npm run dev
    ) &

done

# ------------------------------------------------------------
# Keep All Development Processes Running
# ------------------------------------------------------------

echo ""
echo "=========================================="
echo "All Development Processes Started"
echo "=========================================="

wait
