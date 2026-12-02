# 🏪 Seller Profile Service

Independent Seller Profile & Storefront Microservice for the **NovaMart E-Commerce Microservices Backend**.

| Property | Value |
|---|---|
| Service Name | `backend-seller-profile-service` |
| Port | `3003` |
| Database (SQL) | PostgreSQL |
| Database (NoSQL) | MongoDB |
| Cache | Redis |
| Storage | Local / AWS S3 |

## ✨ Features

- **Seller Authentication & Authorization:** Seller-only access using JWT verification and `role === "seller"`.
- **Seller Profile Management:** Create and update seller profile information.
- **Store Settings Management:** Persist store settings in MongoDB (`store_settings`).
- **Bank Information:** Store seller bank details and mask account numbers in responses (e.g. `****1234`).
- **Public Storefront:** Public endpoint to retrieve seller storefront information without exposing sensitive bank or tax data.
- **Store Logo Upload:** Upload and replace store logos using the `logo` multipart field.
- **File Validation:** Magic-byte validation to verify uploaded file content.
- **Local Storage:** Store uploaded logos in `uploads/logos/` by default.
- **AWS S3 Support:** S3 storage provider available for deployments configured with `STORAGE_PROVIDER=s3`.
- **Redis Caching:** Cache-aside strategy for private seller profile and public storefront data.
- **API Documentation:** OpenAPI 3.0.3 documentation with Swagger UI.

## 📁 Project Structure

```text
backend-seller-profile-service/
│
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js
│   │
│   └── SQL/
│       └── postgresql.sql
│
├── src/
│   ├── cache/
│   │   └── cache.service.js
│   │
│   ├── config/
│   │   ├── cache.js
│   │   ├── env.js
│   │   ├── nosql.js
│   │   └── sql.js
│   │
│   ├── controllers/
│   │   └── sellerProfile.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── repositories/
│   │   ├── seller.repository.js
│   │   └── storeSettings.repository.js
│   │
│   ├── routes/
│   │   ├── health.routes.js
│   │   └── sellerProfile.routes.js
│   │
│   ├── services/
│   │   └── sellerProfile.service.js
│   │
│   ├── storage/
│   │   ├── local.provider.js
│   │   ├── s3.provider.js
│   │   └── storage.service.js
│   │
│   ├── utils/
│   │   └── logger.js
│   │
│   ├── app.js
│   └── server.js
│
├── uploads/
│   └── logos/
│       └── [uploaded-logo-files]
│
├── .env.example
├── package-lock.json
├── package.json
└── README.md
```

## ⚙️ Environment Configuration

Create a `.env` file in the service root directory.

```env
# Server Configuration
NODE_ENV=development
PORT=3003
SERVICE_NAME=backend-seller-profile-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service

# Storage Configuration (local | s3)
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=uploads
LOCAL_PUBLIC_BASE_URL=/uploads
MAX_FILE_SIZE_MB=5

# AWS S3 Configuration (required only when STORAGE_PROVIDER=s3)
AWS_REGION=us-east-1
AWS_S3_BUCKET=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_PUBLIC_URL=

# PostgreSQL Configuration (Seller Profile Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_seller_profile_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Seller Profile Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_seller_profile_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

| Variable | Description | Default / Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Service port | `3003` |
| `SERVICE_NAME` | Service identifier | `backend-seller-profile-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Logging level | `info` |
| `JWT_SECRET` | Secret used for JWT verification; must match Auth Service | Required |
| `JWT_ISSUER` | Expected JWT issuer | `backend-auth-service` |
| `STORAGE_PROVIDER` | File storage provider | `local` |
| `LOCAL_UPLOAD_DIR` | Local upload directory | `uploads` |
| `LOCAL_PUBLIC_BASE_URL` | Public base path for local files | `/uploads` |
| `MAX_FILE_SIZE_MB` | Maximum upload size in MB | `5` |
| `AWS_REGION` | AWS region | `us-east-1` |
| `AWS_S3_BUCKET` | S3 bucket name | Required for S3 |
| `AWS_ACCESS_KEY_ID` | AWS access key | Required for configured key-based access |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | Required for configured key-based access |
| `AWS_S3_PUBLIC_URL` | Public S3 URL base | Optional |
| `PG_HOST` | PostgreSQL host | `localhost` |
| `PG_PORT` | PostgreSQL port | `5432` |
| `PG_DATABASE` | PostgreSQL database | `ecommerce_seller_profile_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | `postgres` |
| `PG_SSL` | Enable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum database pool connections | `10` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/ecommerce_seller_profile_nosql` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration time in seconds | `300` |

**Note:**
- Keep `STORAGE_PROVIDER=local` for local development.
- AWS S3 variables are required only when using S3 storage.
- `JWT_SECRET` must match the Auth Service configuration.
- Never commit actual secrets or AWS credentials to GitHub.
- No rate-limiting environment variables were provided.

## 🗄️ Database Setup

This service uses PostgreSQL for seller profile data, MongoDB for store settings, and Redis for caching.

### 1. PostgreSQL Database Setup

Create the Seller Profile database:

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_seller_profile_db;"
```

Execute the SQL initialization script:

```bash
psql -U postgres -d ecommerce_seller_profile_db -f Database/SQL/postgresql.sql
```

**Database Name:** `ecommerce_seller_profile_db`

### 2. MongoDB Database Setup

Execute the MongoDB initialization script:

```bash
mongosh ecommerce_seller_profile_nosql Database/NoSQL/mongodb.js
```

**Database Name:** `ecommerce_seller_profile_nosql`

**Collection:** `store_settings`

### 3. Redis Configuration

Redis is used for caching private seller profile and public storefront data.

```env
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

Ensure PostgreSQL, MongoDB, and Redis are running before starting the service.

## 🚀 Installation & Running

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Update the `.env` file with your local database credentials and configuration.

### 3. Start the Service

```bash
npm start
```

### 4. Verify Service

| Resource | URL |
|---|---|
| Health Check | `http://localhost:3003/health` |
| Swagger UI | `http://localhost:3003/api-docs` |

## 🔌 API Endpoints

**Base URL:** `http://localhost:3003`

### Health Check

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Seller Profile APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/v1/sellers/profile` | Bearer JWT (`seller`) | Get seller profile, masked bank information, and store settings |
| `PUT` | `/api/v1/sellers/profile` | Bearer JWT (`seller`) | Create or update seller profile and store settings |
| `POST` | `/api/v1/sellers/profile/logo` | Bearer JWT (`seller`) | Upload or replace store logo |
| `GET` | `/api/v1/sellers/:sellerId/store` | Public | Get public storefront information |

### 🔑 Authentication

Private seller endpoints require a valid JWT access token issued by the Auth Service.

Include the token in the request header:

```http
Authorization: Bearer <access_token>
```

**Authorization rules:**
- Only authenticated users with `role === "seller"` can access private seller profile operations.
- Seller profile operations use the authenticated seller identity.
- Public storefront information is accessible without authentication.
- Sensitive bank and tax information is excluded from public storefront responses.

### 🖼️ Store Logo Upload

**Endpoint:**

```http
POST /api/v1/sellers/profile/logo
```

**Content-Type:**

```http
multipart/form-data
```

**Form field:**

| Field | Type | Description |
|---|---|---|
| `logo` | File | Seller store logo |

The service validates uploaded file content using magic bytes and applies the configured maximum file size.

## 🏗️ Service Architecture

```mermaid
flowchart TD
    A[Frontend] -->|HTTP Request| B[Seller Profile Service]

    B --> C[Authentication Middleware]
    C --> D[Seller Profile Controller]
    D --> E[Seller Profile Service Layer]

    E --> F[Seller Repository]
    E --> G[Store Settings Repository]
    E --> H[Cache Service]
    E --> I[Storage Service]

    F --> J[(PostgreSQL)]
    G --> K[(MongoDB)]
    H --> L[(Redis)]

    I --> M[Local Storage]
    I --> N[AWS S3]

    B --> O[Health Routes]
```

## 🛡️ Security & Best Practices

- Validate JWT tokens using the same secret and issuer configured in the Auth Service.
- Restrict private profile operations to authenticated sellers.
- Prevent public APIs from exposing bank account numbers and tax information.
- Mask bank account numbers in private profile responses.
- Validate uploaded files using magic-byte checks.
- Enforce the configured maximum file size.
- Keep database credentials and AWS secrets in environment variables.
- Use IAM roles instead of long-lived AWS access keys where supported.
- Use HTTPS in production.
- Configure appropriate frontend origins instead of using unrestricted CORS in production.

## 📌 Summary

The Seller Profile Service manages seller-specific profile information and storefront settings independently of other NovaMart microservices.

It provides:

- Seller profile creation and updates.
- Store settings management.
- Secure bank information handling.
- Public storefront information.
- Store logo uploads with local and S3 storage support.
- Redis-based caching.
- PostgreSQL and MongoDB persistence.

**Service URL:** `http://localhost:3003`

**Swagger Documentation:** `http://localhost:3003/api-docs`