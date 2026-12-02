# 📋 NovaMart – Order History Service

Independent Order History & Activity Timeline Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-order-history-service` |
| Service Port | `3008` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| Internal Authentication | `x-internal-api-key` |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 📥 **Internal Order Recording** – Accepts order records from other backend microservices using `x-internal-api-key`.
- 🔄 **Order Summary Upsert** – Inserts or updates read-optimized order summaries in PostgreSQL (`order_summary`).
- 📑 **Seller ID Indexing** – Uses a GIN index on `seller_ids` for efficient seller-related order lookups.
- 🕒 **Activity Timeline** – Stores chronological order activity events in MongoDB (`activity_timeline`).
- 👤 **Buyer Order History** – Provides paginated order history for authenticated customers.
- 🏪 **Seller Order Listing** – Provides seller-specific order listings and filters line items to the requesting seller.
- 🔍 **Order Details** – Retrieves order summary and chronological activity timeline.
- ⚡ **Redis Caching** – Cache-aside strategy for order detail lookups.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text
backend-order-history-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL order summary schema & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations for order details
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── orderHistory.controller.js # Order history HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT authentication middleware
│   │   └── error.middleware.js        # Centralized error handling
│   │
│   ├── repositories/
│   │   ├── activity.repository.js     # MongoDB order activity timeline operations
│   │   └── orderSummary.repository.js # PostgreSQL order summary operations
│   │
│   ├── routes/
│   │   ├── health.routes.js           # Service health-check route
│   │   └── orderHistory.routes.js     # Order history API route definitions
│   │
│   ├── services/
│   │   └── orderHistory.service.js    # Order history and activity timeline business logic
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
└── README.md                          # Order History Service documentation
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

---

## 📦 Installation & Configuration

### 1. Install Dependencies

Run from the `backend-order-history-service` directory:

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
PORT=3008
SERVICE_NAME=backend-order-history-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service

# Internal Service-to-Service Communication
INTERNAL_API_KEY=replace-with-shared-internal-api-key

# PostgreSQL Configuration (Order History Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_order_history_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Order History Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_order_history_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Order History Service port | `3008` |
| `SERVICE_NAME` | Service identifier | `backend-order-history-service` |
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

The internal recording endpoint requires the `x-internal-api-key` header.

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Order History Service database name | `ecommerce_order_history_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for activity timeline | `mongodb://localhost:27017/ecommerce_order_history_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Keep JWT secrets, internal API keys and database credentials private. Configure explicit trusted CORS origins in production instead of using `*`.

---

## 🗄️ Database Setup

Order History Service uses PostgreSQL and MongoDB for separate data storage responsibilities.

### 1. PostgreSQL Setup

PostgreSQL stores read-optimized order summaries.

**Step 1 – Create Database**

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_order_history_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-order-history-service` directory:

```bash
psql -U postgres -d ecommerce_order_history_db -f Database/SQL/postgresql.sql
```

The SQL initialization script prepares the order summary database structure.

**Order Summary Table:**

```text
order_summary
```

The table includes a GIN index on `seller_ids` to support seller-related order lookups.

### 2. MongoDB Setup

MongoDB stores chronological order activity events.

**Initialize MongoDB:**

```bash
mongosh ecommerce_order_history_nosql Database/NoSQL/mongodb.js
```

**MongoDB Connection URI:**

```text
mongodb://localhost:27017/ecommerce_order_history_nosql
```

**MongoDB Collection:**

```text
activity_timeline
```

The initialization script prepares the MongoDB structures used by the Order History Service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text
redis://localhost:6379
```

Redis is used for caching order detail lookups with the configured TTL.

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
| Order History Service | `http://localhost:3008` |
| Health Check | `http://localhost:3008/health` |
| Swagger UI | `http://localhost:3008/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text
http://localhost:3008
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Order History APIs

| Method | Endpoint | Authentication / Role | Description |
|---|---|---|---|
| `POST` | `/api/v1/order-history/records` | `x-internal-api-key` | Upsert order summary and append activity event |
| `GET` | `/api/v1/order-history/orders` | Bearer JWT | Retrieve paginated buyer order history |
| `GET` | `/api/v1/order-history/orders/:orderId` | Bearer JWT (buyer or seller) | Retrieve order summary and chronological activity timeline |
| `GET` | `/api/v1/order-history/seller/orders` | Bearer JWT (`seller`) | Retrieve paginated orders containing the seller's items |

---

## 🔐 Authentication & Authorization

Order History Service supports JWT authentication for buyer and seller operations, along with internal API key authentication for order recording.

### 1. JWT Authentication

Protected buyer and seller endpoints require:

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

### 2. Internal API Authentication

The internal order recording endpoint requires:

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

The key must match the shared `INTERNAL_API_KEY` configured in the calling backend service.

### 3. Role-Based Access

| Operation | Access |
|---|---|
| Buyer order history | Authenticated buyer |
| Seller order listing | Authenticated seller |
| Order details | Authenticated buyer or seller |
| Internal order recording | Authorized backend service |

Seller order listing filters the returned line items to the requesting seller.

---

## 📥 Internal Order Recording

Order History Service provides an internal endpoint to receive order records from other backend microservices.

**Endpoint:**

```http
POST /api/v1/order-history/records
```

**Authentication Header:**

```http
x-internal-api-key: <INTERNAL_API_KEY>
```

The recording operation performs:

1. Upsert of the order summary in PostgreSQL.
2. Append of an activity event to MongoDB.

This allows order summaries and their activity timelines to be maintained separately.

---

## 👤 Buyer Order History

**Endpoint:**

```http
GET /api/v1/order-history/orders
```

- Requires a valid Bearer JWT.
- Retrieves the authenticated buyer's order history.
- Supports paginated results.

---

## 🏪 Seller Order History

**Endpoint:**

```http
GET /api/v1/order-history/seller/orders
```

- Requires a valid Bearer JWT.
- Accessible to users with the `seller` role.
- Returns paginated orders containing the seller's products.
- Filters line items to show only the requesting seller's items.

---

## 🔍 Order Details & Activity Timeline

**Endpoint:**

```http
GET /api/v1/order-history/orders/:orderId
```

- Requires a valid Bearer JWT.
- Supports buyer or seller access according to ownership/authorization rules.
- Retrieves the order summary.
- Includes the chronological activity timeline.

The order summary is stored in PostgreSQL, while activity events are stored in MongoDB.

---

## ⚡ Redis Caching

Order History Service uses Redis cache-aside operations for order detail lookups.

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
http://localhost:3008/api-docs
```

Use Swagger UI to explore the available endpoints, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Client[Frontend / API Client]
    Internal[Checkout Service / Internal Backend]

    subgraph OrderHistory[Order History Service - Port 3008]
        Routes[Order History Routes]
        Auth[JWT / Internal Auth Middleware]
        Controller[Order History Controller]
        Service[Order History Service]
        SummaryRepo[Order Summary Repository]
        ActivityRepo[Activity Repository]
        Cache[Cache Service]
    end

    PostgreSQL[(PostgreSQL - order_summary)]
    MongoDB[(MongoDB - activity_timeline)]
    Redis[(Redis Cache)]

    Client --> Routes
    Internal --> Routes
    Routes --> Auth
    Auth --> Controller
    Controller --> Service

    Service --> SummaryRepo
    Service --> ActivityRepo
    Service --> Cache

    SummaryRepo --> PostgreSQL
    ActivityRepo --> MongoDB
    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3008/health
```

Open Swagger UI:

```text
http://localhost:3008/api-docs
```

Test buyer history, seller history, order details and internal order recording using Swagger UI or an API client with the appropriate authentication headers.

---

## 🔒 Security Considerations

- Buyer and seller endpoints require JWT authentication.
- JWT verification uses the shared Auth Service secret and configured issuer.
- Internal order recording requires `x-internal-api-key`.
- Seller order listings are restricted to the authenticated seller's items.
- Order details require buyer or seller authorization.
- Database credentials and internal API keys must remain private.
- Production deployments should use HTTPS.
- Configure explicit trusted CORS origins in production.
- Never commit `.env` to version control.

---

## 👨‍💻 Development Notes

- Order History Service independently manages order history and activity timelines.
- PostgreSQL stores read-optimized order summaries.
- MongoDB stores chronological activity events.
- Redis caches order detail lookups.
- Internal backend services record orders through the protected recording endpoint.
- Buyer and seller endpoints provide separate order listing experiences.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| SQL Table | `order_summary` |
| NoSQL Database | MongoDB |
| MongoDB Collection | `activity_timeline` |
| Cache | Redis |
| Authentication | JWT |
| Internal Authentication | API Key |
| Indexing | PostgreSQL GIN Index (`seller_ids`) |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Order History & Activity Timeline Microservice**