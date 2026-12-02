# 💳 NovaMart – Payment Service

Independent Payment Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-payment-service` |
| Service Port | `3007` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT / Internal API Key |
| Payment Gateway | Mock Payment Gateway |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 💳 **Mock Payment Gateway** – Simulates payment processing with success and failure scenarios.
- 🧪 **Payment Simulation** – Supports `simulateStatus` values: `success` and `failure`.
- 🔐 **Dual Authentication** – Accepts either Bearer JWT or `x-internal-api-key` authentication.
- 💾 **Atomic Payment Persistence** – Stores payment and transaction records in PostgreSQL.
- 📋 **Gateway Auditing** – Stores raw gateway request and response information in MongoDB (`gateway_logs`).
- 🔗 **Order History Integration** – Reports payment activity to Order History Service through its internal recording endpoint.
- ⚡ **Redis Caching** – Cache-aside strategy for payment lookups by `paymentId` and `orderId`.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text
backend-payment-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL payment & transaction schema
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations for payment lookups
│   │
│   ├── clients/
│   │   ├── checkout.client.js         # Internal REST client for Checkout Service
│   │   └── orderHistory.client.js     # Internal REST client for Order History Service
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── payment.controller.js      # Payment HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT and internal API key authentication
│   │   └── error.middleware.js        # Centralized error handling
│   │
│   ├── repositories/
│   │   ├── gatewayLog.repository.js   # MongoDB gateway request/response audit operations
│   │   └── payment.repository.js      # PostgreSQL payment & transaction operations
│   │
│   ├── routes/
│   │   ├── health.routes.js           # Service health-check route
│   │   └── payment.routes.js          # Payment API route definitions
│   │
│   ├── services/
│   │   └── payment.service.js         # Payment processing & orchestration logic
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
└── README.md                          # Payment Service documentation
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

- Checkout Service should be accessible at the configured `CHECKOUT_SERVICE_URL` when its integration is required.
- Order History Service should be accessible at the configured `ORDER_HISTORY_SERVICE_URL` for payment activity reporting.

---

## 📦 Installation & Configuration

### 1. Install Dependencies

Run from the `backend-payment-service` directory:

```bash
npm install
```

### 2. Create Environment File

Create `.env` from the provided template:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 3. Configure Environment Variables

Update `.env` according to your local environment.

```env
# Server Configuration
NODE_ENV=development
PORT=3007
SERVICE_NAME=backend-payment-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service

# Internal Service-to-Service Communication
INTERNAL_API_KEY=replace-with-shared-internal-api-key
CHECKOUT_SERVICE_URL=http://localhost:3006
ORDER_HISTORY_SERVICE_URL=http://localhost:3008
SERVICE_REQUEST_TIMEOUT_MS=5000

# PostgreSQL Configuration (Payment Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_payment_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Payment Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_payment_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Payment Service port | `3007` |
| `SERVICE_NAME` | Service identifier | `backend-payment-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Application logging level | `info` |

#### JWT Verification Configuration

| Variable | Description | Example |
|---|---|---|
| `JWT_SECRET` | Secret used to verify JWT signatures; must match Auth Service | Strong shared secret |
| `JWT_ISSUER` | Expected JWT issuer | `backend-auth-service` |

#### Internal Service-to-Service Communication

| Variable | Description | Example |
|---|---|---|
| `INTERNAL_API_KEY` | Shared key for internal service authentication | Strong shared key |
| `CHECKOUT_SERVICE_URL` | Checkout Service base URL | `http://localhost:3006` |
| `ORDER_HISTORY_SERVICE_URL` | Order History Service base URL | `http://localhost:3008` |
| `SERVICE_REQUEST_TIMEOUT_MS` | Timeout for internal service requests | `5000` |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Payment Service database name | `ecommerce_payment_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for gateway logs | `mongodb://localhost:27017/ecommerce_payment_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Keep JWT secrets, internal API keys and database credentials private. Configure explicit trusted CORS origins in production instead of using `*`.

---

## 🗄️ Database Setup

Payment Service uses PostgreSQL and MongoDB for separate data storage responsibilities.

### 1. PostgreSQL Setup

PostgreSQL stores payment and transaction records.

**Step 1 – Create Database**

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_payment_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-payment-service` directory:

```bash
psql -U postgres -d ecommerce_payment_db -f Database/SQL/postgresql.sql
```

The SQL initialization script prepares the payment database structure.

**PostgreSQL Tables:**

```text
payments
transactions
```

Payment and transaction records are persisted atomically according to the service implementation.

### 2. MongoDB Setup

MongoDB stores raw payment gateway request and response audit information.

**Initialize MongoDB:**

```bash
mongosh ecommerce_payment_nosql Database/NoSQL/mongodb.js
```

**MongoDB Connection URI:**

```text
mongodb://localhost:27017/ecommerce_payment_nosql
```

**MongoDB Collection:**

```text
gateway_logs
```

The initialization script prepares the MongoDB structures used by the Payment Service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text
redis://localhost:6379
```

Redis is used for caching payment lookups with the configured TTL.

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
| Payment Service | `http://localhost:3007` |
| Health Check | `http://localhost:3007/health` |
| Swagger UI | `http://localhost:3007/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text
http://localhost:3007
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Payment APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/v1/payments` | Bearer JWT or `x-internal-api-key` | Create and process a mock payment |
| `GET` | `/api/v1/payments/order/:orderId` | Bearer JWT (owner) or `x-internal-api-key` | Retrieve payment by order ID |
| `GET` | `/api/v1/payments/:paymentId` | Bearer JWT (owner) or `x-internal-api-key` | Retrieve payment by payment ID |

---

## 🔐 Authentication & Authorization

Payment Service supports two authentication mechanisms.

### 1. JWT Authentication

Customer-facing authenticated requests can use a Bearer JWT.

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**JWT Configuration:**

```env
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service
```

- `JWT_SECRET` must match the Auth Service signing secret.
- `JWT_ISSUER` identifies the expected JWT issuer.
- Payment lookup through JWT requires ownership authorization.

### 2. Internal API Key Authentication

Backend-to-backend requests can use:

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

The key must match the shared `INTERNAL_API_KEY` configured in the calling microservices.

### Authentication Support

| Operation | Supported Authentication |
|---|---|
| Create payment | Bearer JWT or Internal API Key |
| Retrieve payment by order ID | Bearer JWT (owner) or Internal API Key |
| Retrieve payment by payment ID | Bearer JWT (owner) or Internal API Key |

---

## 💳 Mock Payment Gateway

Payment Service includes a mock gateway for simulating payment processing.

It supports two payment outcomes through `simulateStatus`.

### Supported Simulation Statuses

| Value | Description |
|---|---|
| `success` | Simulates a successful payment |
| `failure` | Simulates a failed payment |

The payment request can use the supported `simulateStatus` field to select the simulation outcome.

**Example values:**

```json
{
  "simulateStatus": "success"
}
```

```json
{
  "simulateStatus": "failure"
}
```

These are illustrative field examples, not complete API request bodies.

**Important:** This is a mock payment gateway for development and testing. It does not represent actual payment processing through a live banking or payment provider.

---

## 💾 Payment & Transaction Persistence

Payment Service stores payment information in PostgreSQL.

**PostgreSQL Tables:**

```text
payments
transactions
```

The service uses atomic persistence for payment and transaction records.

This ensures the related database operations are handled together according to the implementation.

---

## 📋 Gateway Request & Response Auditing

MongoDB stores raw gateway request and response information.

**MongoDB Collection:**

```text
gateway_logs
```

The gateway logging repository handles persistence of gateway audit information.

This provides a separate audit storage mechanism from the relational payment records.

---

## 🔗 Order History Service Integration

Payment Service reports payment activity to Order History Service.

**Target Endpoint:**

```http
POST /api/v1/order-history/records
```

**Base URL:**

```env
ORDER_HISTORY_SERVICE_URL=http://localhost:3008
```

**Internal Authentication Header:**

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

Payment Service uses `orderHistory.client.js` for this integration.

The Order History Service receives the order record and appends the corresponding activity event according to its API contract.

---

## 🔗 Checkout Service Integration

Payment Service also contains a dedicated client for Checkout Service.

**Base URL:**

```env
CHECKOUT_SERVICE_URL=http://localhost:3006
```

The client is located at:

```text
src/clients/checkout.client.js
```

The exact endpoint and request flow should follow the implementation of this client.

---

## ⚡ Redis Caching

Payment Service uses Redis cache-aside operations for payment lookups by:

- `paymentId`
- `orderId`

**Configuration:**

```env
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

The cache expiration duration is configurable through `CACHE_TTL_SECONDS`.

---

## 📖 API Documentation

Interactive API documentation is available through Swagger UI:

```text
http://localhost:3007/api-docs
```

Use Swagger UI to explore payment operations, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Client[Frontend / API Client]
    Checkout[Checkout Service]

    subgraph Payment[Payment Service - Port 3007]
        Routes[Payment Routes]
        Auth[JWT / Internal Auth Middleware]
        Controller[Payment Controller]
        Service[Payment Service]
        CheckoutClient[Checkout Client]
        HistoryClient[Order History Client]
        PaymentRepo[Payment Repository]
        GatewayRepo[Gateway Log Repository]
        Cache[Cache Service]
    end

    PostgreSQL[(PostgreSQL - payments & transactions)]
    MongoDB[(MongoDB - gateway_logs)]
    Redis[(Redis Cache)]
    OrderHistory[Order History Service]

    Client --> Routes
    Checkout --> Routes
    Routes --> Auth
    Auth --> Controller
    Controller --> Service

    Service --> CheckoutClient
    Service --> HistoryClient
    Service --> PaymentRepo
    Service --> GatewayRepo
    Service --> Cache

    CheckoutClient --> Checkout
    HistoryClient --> OrderHistory

    PaymentRepo --> PostgreSQL
    GatewayRepo --> MongoDB
    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3007/health
```

Open Swagger UI:

```text
http://localhost:3007/api-docs
```

Test the payment creation and lookup endpoints using Swagger UI or an API client with either a valid Bearer JWT or internal API key.

---

## 🔒 Security Considerations

- Payment endpoints support JWT or internal API key authentication.
- JWT verification uses the shared Auth Service secret and configured issuer.
- JWT-based payment lookup requires owner authorization.
- Internal API keys must remain private and be shared only with authorized backend services.
- Database credentials must not be committed to version control.
- Gateway audit information should be protected from unauthorized access.
- Production deployments should use HTTPS.
- Configure explicit trusted CORS origins for production.
- Never commit `.env` to version control.

---

## 👨‍💻 Development Notes

- Payment Service independently manages payment processing.
- Mock gateway supports success and failure simulation.
- PostgreSQL stores payments and transactions.
- MongoDB stores raw gateway request and response logs.
- Redis caches payment lookups.
- Checkout Service has a dedicated client integration.
- Order History Service receives payment activity records.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| SQL Tables | `payments`, `transactions` |
| NoSQL Database | MongoDB |
| MongoDB Collection | `gateway_logs` |
| Cache | Redis |
| Authentication | JWT / Internal API Key |
| Payment Gateway | Mock Payment Gateway |
| Checkout Integration | Checkout Service |
| Order History Integration | Order History Service |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Payment Microservice**