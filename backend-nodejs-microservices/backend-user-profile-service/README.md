# 👤 User Profile Service

Independent User Profile Microservice for the **NovaMart E-Commerce Microservices Backend**.

| Property | Value |
|---|---|
| Service Name | `backend-user-profile-service` |
| Port | `3002` |
| Database (SQL) | PostgreSQL |
| Database (NoSQL) | MongoDB |
| Cache | Redis |
| Storage | Local / AWS S3 |

## ✨ Features

- **User Profile Management:** View and update user profile details stored in PostgreSQL (`profiles`).
- **User Preferences:** Manage user preferences stored in MongoDB (`preferences`).
- **Shipping Address Management:** Create, view, update, and delete saved shipping addresses.
- **Default Address Management:** Set a saved shipping address as the default address.
- **Profile Photo Upload:** Upload and replace profile photos using multipart form data.
- **File Validation:** Magic-byte validation for uploaded files.
- **Local Storage:** Store uploaded profile photos in the `uploads/` directory by default.
- **AWS S3 Support:** S3 storage provider available for deployments configured with `STORAGE_PROVIDER=s3`.
- **Redis Caching:** Cache-aside strategy for user profiles and addresses.
- **API Documentation:** OpenAPI 3.0.3 documentation with Swagger UI.

## 📁 Project Structure

```text
backend-user-profile-service/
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
│   │   └── userProfile.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── repositories/
│   │   ├── preference.repository.js
│   │   └── profile.repository.js
│   │
│   ├── routes/
│   │   ├── health.routes.js
│   │   └── userProfile.routes.js
│   │
│   ├── services/
│   │   └── userProfile.service.js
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
│   └── avatars/
│       └── [uploaded-avatar-files]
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
PORT=3002
SERVICE_NAME=backend-user-profile-service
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

# PostgreSQL Configuration (User Profile Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_user_profile_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (User Profile Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_user_profile_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

| Variable | Description | Default / Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Service port | `3002` |
| `SERVICE_NAME` | Service identifier | `backend-user-profile-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Logging level | `info` |
| `JWT_SECRET` | Secret used for JWT verification; must match Auth Service | Required |
| `JWT_ISSUER` | Expected JWT issuer | `backend-auth-service` |
| `STORAGE_PROVIDER` | File storage provider | `local` |
| `LOCAL_UPLOAD_DIR` | Local upload directory | `uploads` |
| `LOCAL_PUBLIC_BASE_URL` | Public base path for uploaded files | `/uploads` |
| `MAX_FILE_SIZE_MB` | Maximum upload size in MB | `5` |
| `AWS_REGION` | AWS region | `us-east-1` |
| `AWS_S3_BUCKET` | S3 bucket name | Required for S3 |
| `AWS_ACCESS_KEY_ID` | AWS access key | Required for configured key-based access |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | Required for configured key-based access |
| `AWS_S3_PUBLIC_URL` | Public S3 URL base | Optional |
| `PG_HOST` | PostgreSQL host | `localhost` |
| `PG_PORT` | PostgreSQL port | `5432` |
| `PG_DATABASE` | PostgreSQL database | `ecommerce_user_profile_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | `postgres` |
| `PG_SSL` | Enable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum database pool connections | `10` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/ecommerce_user_profile_nosql` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration time in seconds | `300` |

**Configuration Notes:**
- Keep `STORAGE_PROVIDER=local` for local development.
- AWS S3 variables are required only when using S3 storage.
- `JWT_SECRET` must match the Auth Service configuration.
- Never commit actual secrets or AWS credentials to GitHub.
- No rate-limiting environment variables were provided.

## 🗄️ Database Setup

This service uses PostgreSQL for user profiles and addresses, MongoDB for user preferences, and Redis for caching.

### 1. PostgreSQL Database Setup

Create the User Profile database:

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_user_profile_db;"
```

Execute the SQL initialization script:

```bash
psql -U postgres -d ecommerce_user_profile_db -f Database/SQL/postgresql.sql
```

**Database Name:** `ecommerce_user_profile_db`

### 2. MongoDB Database Setup

Execute the MongoDB initialization script:

```bash
mongosh ecommerce_user_profile_nosql Database/NoSQL/mongodb.js
```

**Database Name:** `ecommerce_user_profile_nosql`

**Collection:** `preferences`

### 3. Redis Configuration

Redis is used for caching user profiles and addresses.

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

### 4. Development Mode

For development with automatic reload:

```bash
npm run dev
```

### 5. Verify Service

| Resource | URL |
|---|---|
| Health Check | `http://localhost:3002/health` |
| Swagger UI | `http://localhost:3002/api-docs` |

## 🔌 API Endpoints

**Base URL:** `http://localhost:3002`

### Health Check

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check PostgreSQL, MongoDB, and Redis health status |

### User Profile APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/v1/users/profile` | Bearer JWT | Get user profile and preferences |
| `PUT` | `/api/v1/users/profile` | Bearer JWT | Create or update user profile and preferences |
| `POST` | `/api/v1/users/profile/photo` | Bearer JWT | Upload or replace profile photo |
 
### Shipping Address APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/v1/users/addresses` | Bearer JWT | List saved addresses |
| `POST` | `/api/v1/users/addresses` | Bearer JWT | Add a new address |
| `PUT` | `/api/v1/users/addresses/:addressId` | Bearer JWT | Update an existing address |
| `PATCH` | `/api/v1/users/addresses/:addressId/default` | Bearer JWT | Set an address as the default address |
| `DELETE` | `/api/v1/users/addresses/:addressId` | Bearer JWT | Delete an address |

### 🔑 Authentication

Private user profile and address endpoints require a valid JWT access token issued by the Auth Service.

Include the token in the request header:

```http
Authorization: Bearer <access_token>
```

The service uses JWT verification configuration matching the Auth Service.

### 🖼️ Profile Photo Upload

**Endpoint:**

```http
POST /api/v1/users/profile/photo
```

**Content-Type:**

```http
multipart/form-data
```

**Form field:**

| Field | Type | Description |
|---|---|---|
| `photo` | File | User profile photo |

The service validates uploaded file content using magic bytes and applies the configured maximum file size.

## 🏗️ Service Architecture

```mermaid
flowchart TD
    A[Frontend] -->|HTTP Request| B[User Profile Service]

    B --> C[Authentication Middleware]
    C --> D[User Profile Controller]
    D --> E[User Profile Service Layer]

    E --> F[Profile Repository]
    E --> G[Preference Repository]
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
- Require authentication for profile, preference, and address operations.
- Ensure users can access and modify only their own profile and addresses.
- Validate uploaded files using magic-byte checks.
- Enforce the configured maximum file size.
- Keep database credentials and AWS secrets in environment variables.
- Use IAM roles instead of long-lived AWS access keys where supported.
- Use HTTPS in production.
- Configure appropriate frontend origins instead of using unrestricted CORS in production.

## 📌 Summary

The User Profile Service independently manages customer profile information, preferences, shipping addresses, and profile photos within NovaMart.

It provides:

- User profile management.
- User preference management.
- Shipping address CRUD operations.
- Default shipping address management.
- Secure profile photo uploads.
- Local and AWS S3 storage support.
- Redis-based caching.
- PostgreSQL and MongoDB persistence.

**Service URL:** `http://localhost:3002`

**Swagger Documentation:** `http://localhost:3002/api-docs`