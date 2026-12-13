
#!/bin/bash

# =============================================================================
# NovaMart - PostgreSQL Database Initialization
# Initializes all backend service databases and displays tables.
#
# Run from backend-nodejs-microservices root:
# bash sql_db_creation.sh
# =============================================================================

set -e

# PostgreSQL Configuration
DB_HOST="localhost"

# Database name
DB_ADMIN_DB="postgres"

# Master Username
DB_USER="postgres"

DB_PORT="5432"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Store successfully processed database names
SUCCESSFUL_SERVICES=()
SKIPPED_SERVICES=()

echo ""
echo "=========================================================="
echo "       NovaMart PostgreSQL Database Initialization"
echo "=========================================================="

# Ask for PostgreSQL password once
read -rsp "Enter PostgreSQL password: " PGPASSWORD
echo ""
export PGPASSWORD

# Loop through all backend service folders
for SERVICE_DIR in "$ROOT_DIR"/backend-*-service; do

    [ -d "$SERVICE_DIR" ] || continue

    SERVICE_NAME="$(basename "$SERVICE_DIR")"
    SQL_FILE="$SERVICE_DIR/Database/postgresql.sql"

    echo ""
    echo "----------------------------------------------------------"
    echo "Service: $SERVICE_NAME"
    echo "----------------------------------------------------------"

    # Check SQL file
    if [ ! -f "$SQL_FILE" ]; then
        echo "SKIPPED: Database/postgresql.sql not found"
        SKIPPED_SERVICES+=("$SERVICE_NAME")
        continue
    fi

    echo "Executing PostgreSQL initialization..."

    # Execute SQL file
    if psql \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_ADMIN_DB" \
        -v ON_ERROR_STOP=1 \
        -f "$SQL_FILE"; then

        echo "SUCCESS: $SERVICE_NAME"
        SUCCESSFUL_SERVICES+=("$SERVICE_NAME")

    else
        echo "FAILED: $SERVICE_NAME"
        unset PGPASSWORD
        exit 1
    fi

done

# Remove password from environment
unset PGPASSWORD

# =============================================================================
# Final Database and Table Report
# =============================================================================

echo ""
echo ""
echo "=========================================================="
echo "              DATABASE INITIALIZATION REPORT"
echo "=========================================================="

for SERVICE_NAME in "${SUCCESSFUL_SERVICES[@]}"; do

    # Derive database name from service folder
    # Example: backend-auth-service -> ecommerce_auth_db
    SERVICE_KEY="${SERVICE_NAME#backend-}"
    SERVICE_KEY="${SERVICE_KEY%-service}"
    DB_NAME="ecommerce_${SERVICE_KEY//-/_}_db"

    echo ""
    echo "DATABASE: $DB_NAME"
    echo "----------------------------------------------------------"

    # Check database existence
    DB_EXISTS=$(psql \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_ADMIN_DB" \
        -tAc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME';")

    if [ "$DB_EXISTS" != "1" ]; then
        echo "Database not found."
        continue
    fi

    # Display all tables in the database
    TABLES=$(psql \
        -h "$DB_HOST" \
        -p "$DB_PORT" \
        -U "$DB_USER" \
        -d "$DB_NAME" \
        -tAc "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;")

    if [ -z "$TABLES" ]; then
        echo "No tables found."
    else
        while IFS= read -r TABLE_NAME; do
            [ -n "$TABLE_NAME" ] && echo "  [TABLE] $TABLE_NAME"
        done <<< "$TABLES"
    fi

done

# =============================================================================
# Skipped Services
# =============================================================================

if [ ${#SKIPPED_SERVICES[@]} -gt 0 ]; then
    echo ""
    echo "SKIPPED SERVICES:"
    for SERVICE in "${SKIPPED_SERVICES[@]}"; do
        echo "  - $SERVICE"
    done
fi

# =============================================================================
# Final Summary
# =============================================================================

echo ""
echo "=========================================================="
echo "Successful Services : ${#SUCCESSFUL_SERVICES[@]}"
echo "Skipped Services    : ${#SKIPPED_SERVICES[@]}"
echo "=========================================================="
echo "PostgreSQL initialization report completed."
echo "=========================================================="
