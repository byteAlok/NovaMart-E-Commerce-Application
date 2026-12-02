# 🔐 NovaMart – Auth Service

Independent Authentication Microservice for the **NovaMart E-Commerce Microservices Backend**.

<details>
<summary>Service Information</summary>

| Property | Details |
|---|---|
| Service Name | `backend-auth-service` |
| Service Port | `3001` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| API Documentation | Swagger / OpenAPI 3.0.3 |

</details>

---

## ✨ Features

- 👤 **User & Seller Registration** – Supports registration with `user` and `seller` roles.
- 🔑 **Password Security** – Password hashing using `bcryptjs`.
- 📧 **Email Verification** – 6-digit OTP generation, HMAC hashing, expiration and maximum attempt enforcement.
- 🛡️ **Verified Account Login** – Prevents login until email verification is completed.
- 🎟️ **JWT Authentication** – Token generation with `sub`, `email`, `role` and `jti` claims.
- 🔒 **Session Management** – MongoDB-based session tracking and revocation through logout.
- ⚡ **Redis Caching** – Cache-aside strategy for user profiles and active sessions, with fail-open behavior during cache outages.
- 🔗 **Notification Integration** – REST client integration with Notification Service for OTP email dispatch using `x-internal-api-key`.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text
backend-auth-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL schema, tables & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations
│   │
│   ├── clients/
│   │   └── notification.client.js     # Internal REST client for Notification Service
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── auth.controller.js         # Authentication HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT authentication middleware
│   │   └── error.middleware.js        # Centralized error handling
│   │
│   ├── repositories/
│   │   ├── otp.repository.js          # OTP database operations
│   │   ├── session.repository.js      # User session persistence & revocation
│   │   └── user.repository.js         # User database operations
│   │
│   ├── routes/
│   │   ├── auth.routes.js             # Authentication API route definitions
│   │   └── health.routes.js           # Service health-check route
│   │
│   ├── services/
│   │   ├── auth.service.js            # Registration, login & authentication logic
│   │   └── otp.service.js             # OTP generation, verification & resend logic
│   │
│   ├── utils/
│   │   ├── jwt.js                     # JWT generation & verification utilities
│   │   └── logger.js                  # Application logging utility
│   │
│   ├── app.js                         # Express application, middleware & route registration
│   └── server.js                      # Database connections and HTTP server startup
│
├── .env.example                       # Environment variable configuration template
├── package-lock.json                  # Locked dependency versions
├── package.json                       # Dependencies and npm scripts
└── README.md                          # Auth Service documentation
```

---

## 🛠️ Prerequisites

Install the following before running the service:

| Requirement | Version |
|---|---|
| Node.js | >= 20 |
| PostgreSQL | 15+ |
| MongoDB | 6+ |
| Redis | 7+ |

**Additional Requirement:**

- Notification Service should be running on the configured `NOTIFICATION_SERVICE_URL` for OTP email dispatch.

---

## 📦 Installation & Configuration

### 1. Clone the Repository

Navigate to the project directory containing `backend-auth-service`.

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment File

Create a `.env` file from the provided template:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 4. Configure Environment Variables

Update the `.env` file according to your local environment.

```env
# Server Configuration
NODE_ENV=development
PORT=3001
SERVICE_NAME=backend-auth-service
CORS_ORIGIN=*
LOG_LEVEL=info

# Security & JWT Configuration
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_EXPIRES_IN=24h
BCRYPT_SALT_ROUNDS=12

# Internal Service-to-Service Communication
INTERNAL_API_KEY=replace-with-shared-internal-api-key
NOTIFICATION_SERVICE_URL=http://localhost:3009
SERVICE_REQUEST_TIMEOUT_MS=5000

# OTP Configuration
OTP_EXPIRY_MINUTES=10
OTP_MAX_ATTEMPTS=5

# PostgreSQL Configuration (Auth Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_auth_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Auth Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_auth_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Auth Service port | `3001` |
| `SERVICE_NAME` | Service identifier | `backend-auth-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Application logging level | `info` |

#### Security & JWT Configuration

| Variable | Description | Example |
|---|---|---|
| `JWT_SECRET` | Secret used for JWT signing and verification | Strong secret |
| `JWT_EXPIRES_IN` | JWT expiration duration | `24h` |
| `BCRYPT_SALT_ROUNDS` | bcrypt password hashing cost factor | `12` |

#### Internal Service Communication

| Variable | Description | Example |
|---|---|---|
| `INTERNAL_API_KEY` | Shared key for internal service authentication | Strong shared key |
| `NOTIFICATION_SERVICE_URL` | Notification Service base URL | `http://localhost:3009` |
| `SERVICE_REQUEST_TIMEOUT_MS` | Timeout for internal service requests | `5000` |

#### OTP Configuration

| Variable | Description | Example |
|---|---|---|
| `OTP_EXPIRY_MINUTES` | OTP validity duration in minutes | `10` |
| `OTP_MAX_ATTEMPTS` | Maximum permitted OTP verification attempts | `5` |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Auth Service database name | `ecommerce_auth_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI | `mongodb://localhost:27017/ecommerce_auth_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Use strong production secrets and keep `JWT_SECRET`, `INTERNAL_API_KEY`, database credentials and other sensitive values private. The `CORS_ORIGIN=*` setting is suitable only for development/testing where appropriate; configure explicit trusted origins in production.

---

## 🗄️ Database Setup

Auth Service uses PostgreSQL and MongoDB for persistent data storage.

### 1. PostgreSQL Setup

**Step 1 – Create Database**

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_auth_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-auth-service` directory:

```bash
psql -U postgres -d ecommerce_auth_db -f Database/SQL/postgresql.sql
```

This executes the PostgreSQL initialization script.

### 2. MongoDB Setup

Initialize MongoDB collections, indexes and sample records using:

```bash
mongosh ecommerce_auth_nosql Database/NoSQL/mongodb.js
```

MongoDB connection:

```text
mongodb://localhost:27017/ecommerce_auth_nosql
```

The initialization script prepares the MongoDB structures required by the service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure the Redis server is running and accessible through:

```text
redis://localhost:6379
```

The service uses Redis for caching according to the configured cache TTL.

---

## 🚀 Running the Service

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### Service URLs

| Resource | URL |
|---|---|
| Auth Service | `http://localhost:3001` |
| Health Check | `http://localhost:3001/health` |
| Swagger UI | `http://localhost:3001/api-docs` |
| OpenAPI JSON | `http://localhost:3001/api-docs.json` |

---

## 🔌 API Endpoints

Base URL:

```text
http://localhost:3001
```

### Authentication APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a user or seller and trigger OTP email |
| `POST` | `/api/v1/auth/verify-otp` | Public | Verify account email using 6-digit OTP |
| `POST` | `/api/v1/auth/resend-otp` | Public | Resend OTP email |
| `POST` | `/api/v1/auth/login` | Public | Authenticate verified account and receive JWT |
| `POST` | `/api/v1/auth/logout` | Bearer JWT | Revoke active session |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Retrieve authenticated user details |

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check PostgreSQL, MongoDB and Redis health status |

---

## 🔑 Authentication & Authorization

The Auth Service uses JSON Web Tokens (JWT) for authenticated requests.

### JWT Claims

| Claim | Description |
|---|---|
| `sub` | Authenticated user identifier |
| `email` | User email address |
| `role` | User role (`user` or `seller`) |
| `jti` | Unique JWT identifier |

### Authorization Header

Protected endpoints require a Bearer token:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Supported Roles

- `user` – Customer account.
- `seller` – Seller account.

### Logout & Session Revocation

The logout endpoint revokes the active session through MongoDB session tracking.

```http
POST /api/v1/auth/logout
Authorization: Bearer <JWT_TOKEN>
```

---

## 📧 Notification Service Integration

Auth Service integrates with the independent Notification Service to dispatch OTP emails.

**Notification Service URL:**

```text
http://localhost:3009
```

**Internal API Endpoint:**

```http
POST /api/v1/notifications/otp-email
```

**Internal Authentication Header:**

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

Both services must use the same `INTERNAL_API_KEY` value for internal communication.

The Notification Service handles email delivery, while Auth Service handles OTP generation, verification and account authentication.

---

## ⚡ Redis Caching

Auth Service uses Redis for cache-aside operations involving:

- User profiles.
- Active sessions.

**Configuration:**

```env
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

The cache is configured to fail open during cache outages, allowing the service to continue using its underlying data repositories according to its fallback implementation.

---

## 📖 API Documentation

Interactive API documentation is available through Swagger UI.

```text
http://localhost:3001/api-docs
```

OpenAPI JSON specification:

```text
http://localhost:3001/api-docs.json
```

Use Swagger UI to explore available endpoints, request schemas, authentication requirements and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Client[Frontend / API Client]

    subgraph Auth[Auth Service - Port 3001]
        Routes[Auth Routes]
        Controller[Auth Controller]
        Service[Auth Service]
        OTP[OTP Service]
        Middleware[Auth Middleware]
        UserRepo[User Repository]
        OTPRepo[OTP Repository]
        SessionRepo[Session Repository]
        NotifyClient[Notification Client]
        Cache[Cache Service]
    end

    PostgreSQL[(PostgreSQL)]
    MongoDB[(MongoDB)]
    Redis[(Redis)]
    Notification[Notification Service - Port 3009]

    Client --> Routes
    Routes --> Controller
    Controller --> Service
    Controller --> Middleware

    Service --> UserRepo
    Service --> OTP
    OTP --> OTPRepo
    Service --> SessionRepo
    Service --> NotifyClient
    Service --> Cache

    UserRepo --> PostgreSQL
    OTPRepo --> MongoDB
    SessionRepo --> MongoDB
    Cache --> Redis

    NotifyClient --> Notification
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3001/health
```

Check Swagger documentation:

```text
http://localhost:3001/api-docs
```

Test the authentication endpoints through Swagger UI or an API client.

---

## 🔒 Security Considerations

- Passwords are hashed using `bcryptjs`.
- OTP values are HMAC-hashed before storage.
- Email verification is required before login.
- JWT tokens are used for authenticated API access.
- Session revocation is supported through MongoDB.
- Internal service communication uses a shared API key.
- Sensitive environment variables must not be committed to version control.
- Production CORS origins should be explicitly configured.
- Production deployments should use HTTPS.

---

## 👨‍💻 Development Notes

- Each microservice maintains its own independent responsibilities.
- Auth Service manages authentication and account verification.
- Notification Service handles OTP email delivery.
- PostgreSQL stores relational authentication data.
- MongoDB stores OTP and session-related data.
- Redis provides caching for supported authentication data.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database (SQL) | PostgreSQL |
| Database (NoSQL) | MongoDB |
| Cache | Redis |
| Password Hashing | bcryptjs |
| Authentication | JWT |
| Email Integration | Notification Service |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Authentication Microservice**