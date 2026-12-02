# 📧 NovaMart – Notification Service

Independent Internal Notification & Email Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-notification-service` |
| Service Port | `3009` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Email Integration | Console / SMTP |
| Internal Authentication | `x-internal-api-key` |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 🔒 **Internal-Only Access** – All business endpoints require `x-internal-api-key` authentication.
- 📧 **Multiple Email Providers** – Supports Console and SMTP providers through `EMAIL_PROVIDER`.
- 🖥️ **Console Email Provider** – Logs rendered email content without requiring SMTP credentials.
- 🌐 **SMTP Email Provider** – Sends emails using Nodemailer and SMTP-compatible providers such as Gmail, Mailtrap, AWS SES and SendGrid.
- 📝 **Email Templates** – Stores email templates in MongoDB (`email_templates`).
- ⚡ **Redis Cache-Aside** – Caches email templates for faster retrieval.
- 🛡️ **HTML-Safe Rendering** – Supports HTML-safe email template rendering.
- 📋 **Delivery Auditing** – Records notification delivery information in PostgreSQL (`notification_logs`).
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text id="d5c2rm"
backend-notification-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL notification log schema & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations for email templates
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── notification.controller.js # Notification HTTP request handlers
│   │
│   ├── email/
│   │   ├── console.provider.js         # Console-based email provider
│   │   ├── email.service.js            # Email provider selection & dispatch logic
│   │   └── smtp.provider.js            # SMTP-based email delivery using Nodemailer
│   │
│   ├── middlewares/
│   │   ├── error.middleware.js         # Centralized error handling
│   │   └── internalAuth.middleware.js # Internal API key authentication middleware
│   │
│   ├── repositories/
│   │   ├── notificationLog.repository.js # PostgreSQL notification log operations
│   │   └── template.repository.js     # MongoDB email template operations
│   │
│   ├── routes/
│   │   ├── health.routes.js           # Service health-check route
│   │   └── notification.routes.js     # Notification API route definitions
│   │
│   ├── services/
│   │   └── notification.service.js    # Notification business logic & orchestration
│   │
│   ├── utils/
│   │   └── logger.js                  # Application logging utility
│   │
│   ├── app.js                         # Express application, middleware & route registration
│   └── server.js                      # Database connections and HTTP server startup
│
├── .env.example                       # Environment variable configuration template
├── package-lock.json                  # Locked dependency versions
├── package.json                       # Dependencies and npm scripts
└── README.md                          # Notification Service documentation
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

**Additional Requirements:**

- Other backend services must use the same `INTERNAL_API_KEY` for internal notification requests.
- SMTP credentials are required only when `EMAIL_PROVIDER=smtp`.

---

## 📦 Installation & Configuration

### 1. Install Dependencies

Run from the `backend-notification-service` directory:

```bash id="2hxv7d"
npm install
```

### 2. Create Environment File

Create `.env` from the provided template:

```bash id="wqnf5b"
cp .env.example .env
```

For Windows PowerShell:

```powershell id="8ve7s5"
Copy-Item .env.example .env
```

### 3. Configure Environment Variables

Update `.env` according to your local environment.

```env id="6ptv7d"
# Server Configuration
NODE_ENV=development
PORT=3009
SERVICE_NAME=backend-notification-service
CORS_ORIGIN=*
LOG_LEVEL=info

# Internal Service-to-Service Authentication (required for all business endpoints)
INTERNAL_API_KEY=replace-with-shared-internal-api-key

# Email Provider Configuration (console | smtp)
EMAIL_PROVIDER=console
EMAIL_FROM=no-reply@ecommerce.local

# SMTP Configuration (required only when EMAIL_PROVIDER=smtp)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=yourgmail@gmail.com
SMTP_PASS=your_16_character_app_password

# PostgreSQL Configuration (Notification Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_notification_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Notification Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_notification_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=600
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Notification Service port | `3009` |
| `SERVICE_NAME` | Service identifier | `backend-notification-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Application logging level | `info` |

#### Internal Service Authentication

| Variable | Description | Example |
|---|---|---|
| `INTERNAL_API_KEY` | Shared secret used to authenticate internal service requests | Strong shared key |

All business endpoints require the `x-internal-api-key` header.

#### Email Provider Configuration

| Variable | Description | Example |
|---|---|---|
| `EMAIL_PROVIDER` | Selects the email provider | `console` or `smtp` |
| `EMAIL_FROM` | Sender email address | `no-reply@ecommerce.local` |

#### SMTP Configuration

These variables are required only when `EMAIL_PROVIDER=smtp`.

| Variable | Description | Example |
|---|---|---|
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_SECURE` | Enable SMTP TLS mode | `false` |
| `SMTP_USER` | SMTP authentication username | Your Gmail address |
| `SMTP_PASS` | SMTP authentication password | Gmail App Password |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Notification Service database name | `ecommerce_notification_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for email templates | `mongodb://localhost:27017/ecommerce_notification_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `600` |

> **Security Note:** Never commit `.env` to GitHub. Keep internal API keys, SMTP passwords and database credentials private. For production, configure explicit trusted CORS origins instead of `*`.

---

## 🗄️ Database Setup

Notification Service uses PostgreSQL and MongoDB for separate data storage responsibilities.

### 1. PostgreSQL Setup

PostgreSQL stores notification delivery audit logs.

**Step 1 – Create Database**

```bash id="s4uj3g"
psql -U postgres -c "CREATE DATABASE ecommerce_notification_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-notification-service` directory:

```bash id="08n9dd"
psql -U postgres -d ecommerce_notification_db -f Database/SQL/postgresql.sql
```

The SQL initialization script prepares the notification log database structure.

### 2. MongoDB Setup

MongoDB stores reusable email templates.

Initialize the MongoDB database:

```bash id="8jj2h8"
mongosh ecommerce_notification_nosql Database/NoSQL/mongodb.js
```

MongoDB connection URI:

```text id="pj46nd"
mongodb://localhost:27017/ecommerce_notification_nosql
```

The initialization script prepares the MongoDB structures used by the Notification Service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text id="rl01kz"
redis://localhost:6379
```

Redis is used for email template caching with the configured TTL.

---

## 🚀 Running the Service

### Development Mode

```bash id="q1a2x4"
npm run dev
```

### Production Mode

```bash id="h1o5kk"
npm start
```

### Service URLs

| Resource | URL |
|---|---|
| Notification Service | `http://localhost:3009` |
| Health Check | `http://localhost:3009/health` |
| Swagger UI | `http://localhost:3009/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text id="1d8p1a"
http://localhost:3009
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Notification APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/v1/notifications/otp-email` | `x-internal-api-key` | Render and send OTP verification email |
| `POST` | `/api/v1/notifications/order-confirmation` | `x-internal-api-key` | Render and send order confirmation email |
| `GET` | `/api/v1/notifications/logs` | `x-internal-api-key` | Retrieve paginated notification logs |

---

## 🔒 Internal Service Authentication

Notification Service is designed for internal backend-to-backend communication.

All business endpoints require:

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

The key must match the shared `INTERNAL_API_KEY` configured in the calling microservices.

### Integrated Services

| Calling Service | Purpose |
|---|---|
| Auth Service (`3001`) | OTP verification email |
| Checkout Service (`3006`) | Order confirmation email |

The health endpoint is public, while business endpoints require internal API authentication.

---

## 📧 Email Provider Configuration

Notification Service supports two email providers selected through `EMAIL_PROVIDER`.

### 1. Console Provider

**Configuration:**

```env
EMAIL_PROVIDER=console
EMAIL_FROM=no-reply@ecommerce.local
```

- Does not require SMTP credentials.
- Renders email content and logs it to the console.
- Useful for local development and testing.
- Does not deliver actual emails to recipients.

### 2. SMTP Provider

**Configuration:**

```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=yourgmail@gmail.com

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=yourgmail@gmail.com
SMTP_PASS=your_16_character_app_password
```

- Uses Nodemailer for SMTP-based email delivery.
- Supports compatible SMTP providers such as Gmail, Mailtrap, AWS SES and SendGrid.
- Requires valid SMTP credentials.

### Gmail SMTP Setup

For Gmail SMTP:

1. Enable 2-Step Verification on your Google Account.
2. Generate an App Password from Google Account Security.
3. Set your Gmail address in `SMTP_USER`.
4. Set the generated App Password in `SMTP_PASS`.
5. Configure the email provider as `smtp`.

**Important:** Never commit Gmail App Passwords to GitHub or share them publicly. Revoke exposed App Passwords and generate new ones.

### Provider Comparison

| Feature | Console | SMTP |
|---|---|---|
| Configuration | `EMAIL_PROVIDER=console` | `EMAIL_PROVIDER=smtp` |
| SMTP credentials | Not required | Required |
| Email output | Terminal logs | Email delivery |
| Development testing | Yes | Yes |
| Actual email delivery | No | Yes |

---

## 📝 Email Templates

Notification Service stores email templates in MongoDB.

**MongoDB Collection:**

```text
email_templates
```

Features include:

- Reusable email templates.
- MongoDB-based template storage.
- Redis cache-aside for template retrieval.
- HTML-safe template rendering.

The service uses these templates when generating OTP verification and order confirmation emails.

---

## 📋 Notification Logging

Notification Service uses PostgreSQL for delivery auditing.

**PostgreSQL Table:**

```text
notification_logs
```

The notification logging functionality is exposed through:

```http
GET /api/v1/notifications/logs
```

This endpoint supports paginated notification log retrieval and requires the internal API key.

---

## ⚡ Redis Caching

Redis is used for caching email templates.

**Configuration:**

```env
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=600
```

The cache expiration duration is configurable through `CACHE_TTL_SECONDS`.

---

## 📖 API Documentation

Interactive API documentation is available through Swagger UI:

```text
http://localhost:3009/api-docs
```

Use Swagger UI to explore notification endpoints, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Auth[Auth Service]
    Checkout[Checkout Service]

    subgraph Notification[Notification Service - Port 3009]
        Routes[Notification Routes]
        InternalAuth[Internal Auth Middleware]
        Controller[Notification Controller]
        Service[Notification Service]
        Email[Email Service]
        Console[Console Provider]
        SMTP[SMTP Provider]
        TemplateRepo[Template Repository]
        LogRepo[Notification Log Repository]
        Cache[Cache Service]
    end

    MongoDB[(MongoDB - email_templates)]
    PostgreSQL[(PostgreSQL - notification_logs)]
    Redis[(Redis Cache)]

    Auth --> Routes
    Checkout --> Routes

    Routes --> InternalAuth
    InternalAuth --> Controller
    Controller --> Service

    Service --> Email
    Email --> Console
    Email --> SMTP

    Service --> TemplateRepo
    Service --> LogRepo
    Service --> Cache

    TemplateRepo --> MongoDB
    LogRepo --> PostgreSQL
    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3009/health
```

Open Swagger UI:

```text
http://localhost:3009/api-docs
```

Test business endpoints using an API client with a valid `x-internal-api-key` header.

---

## 🔒 Security Considerations

- All business endpoints require internal API key authentication.
- Internal API keys must remain private and be shared only with authorized backend services.
- SMTP credentials must be stored in environment variables.
- Database credentials must not be committed to version control.
- HTML-safe email template rendering helps protect against unsafe template content.
- Production deployments should use HTTPS.
- Configure explicit trusted CORS origins for production.
- Keep the public health endpoint free of sensitive internal configuration details.

---

## 👨‍💻 Development Notes

- Notification Service independently manages notification and email delivery.
- Auth Service uses it for OTP verification emails.
- Checkout Service uses it for order confirmation emails.
- MongoDB stores email templates.
- PostgreSQL stores notification delivery audit logs.
- Redis caches email templates.
- Console and SMTP providers are selected through environment configuration.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Email Provider | Console / SMTP |
| Email Library | Nodemailer (SMTP provider) |
| Internal Authentication | API Key |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Internal Notification & Email Microservice**