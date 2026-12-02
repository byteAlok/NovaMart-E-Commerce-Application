# 🧾 NovaMart – Checkout Service

Independent Checkout & Order Orchestration Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-checkout-service` |
| Service Port | `3006` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| Internal Communication | REST APIs |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 🛒 **Checkout Session Initiation** – Retrieves the authenticated customer's cart from Cart Service and creates a checkout session.
- 🧮 **Server-Side Price Calculation** – Computes subtotal, tax, shipping fee and final order total on the backend.
- 📦 **Order Management** – Persists orders and order items in PostgreSQL.
- ⏳ **Checkout Session Tracking** – Stores checkout session information in MongoDB.
- 💳 **Payment Integration** – Executes payment through the independent Payment Service.
- 🧹 **Automatic Cart Clearing** – Clears the customer's cart after successful payment.
- 📋 **Order History Integration** – Records successful orders in Order History Service.
- 📧 **Order Confirmation Email** – Sends order confirmation through Notification Service after successful payment.
- ⚡ **Redis Caching** – Cache-aside strategy for checkout sessions and orders.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text
backend-checkout-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL order schema & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations for sessions and orders
│   │
│   ├── clients/
│   │   ├── cart.client.js             # Internal REST client for Cart Service
│   │   ├── notification.client.js     # Internal REST client for Notification Service
│   │   ├── orderHistory.client.js     # Internal REST client for Order History Service
│   │   ├── payment.client.js          # Internal REST client for Payment Service
│   │   └── product.client.js          # Internal REST client for Product Service
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── checkout.controller.js     # Checkout HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT authentication middleware
│   │   └── error.middleware.js        # Centralized error handling
│   │
│   ├── repositories/
│   │   ├── checkoutSession.repository.js # MongoDB checkout session operations
│   │   └── order.repository.js        # PostgreSQL order and order item operations
│   │
│   ├── routes/
│   │   ├── checkout.routes.js         # Checkout API route definitions
│   │   └── health.routes.js           # Service health-check route
│   │
│   ├── services/
│   │   └── checkout.service.js        # Checkout, pricing, order & payment orchestration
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
└── README.md                          # Checkout Service documentation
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

The following microservices should be accessible for their respective checkout operations:

- Cart Service – Port `3005`
- Payment Service – Port `3007`
- Order History Service – Port `3008`
- Notification Service – Port `3009`

Product Service integration is also represented by a dedicated client in the project structure.

---

## 📦 Installation & Configuration

### 1. Install Dependencies

Run from the `backend-checkout-service` directory:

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
PORT=3006
SERVICE_NAME=backend-checkout-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service

# Internal Service-to-Service Communication
INTERNAL_API_KEY=replace-with-shared-internal-api-key
CART_SERVICE_URL=http://localhost:3005
PAYMENT_SERVICE_URL=http://localhost:3007
ORDER_HISTORY_SERVICE_URL=http://localhost:3008
NOTIFICATION_SERVICE_URL=http://localhost:3009
SERVICE_REQUEST_TIMEOUT_MS=5000

# Checkout Pricing & Session Configuration
CHECKOUT_SESSION_TTL_MINUTES=30
TAX_RATE=0.08
SHIPPING_FEE=9.99
FREE_SHIPPING_THRESHOLD=100

# PostgreSQL Configuration (Checkout Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_checkout_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Checkout Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_checkout_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Checkout Service port | `3006` |
| `SERVICE_NAME` | Service identifier | `backend-checkout-service` |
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
| `CART_SERVICE_URL` | Cart Service base URL | `http://localhost:3005` |
| `PAYMENT_SERVICE_URL` | Payment Service base URL | `http://localhost:3007` |
| `ORDER_HISTORY_SERVICE_URL` | Order History Service base URL | `http://localhost:3008` |
| `NOTIFICATION_SERVICE_URL` | Notification Service base URL | `http://localhost:3009` |
| `SERVICE_REQUEST_TIMEOUT_MS` | Timeout for internal service requests | `5000` |

#### Checkout Pricing & Session Configuration

| Variable | Description | Example |
|---|---|---|
| `CHECKOUT_SESSION_TTL_MINUTES` | Checkout session validity duration in minutes | `30` |
| `TAX_RATE` | Configured tax rate | `0.08` |
| `SHIPPING_FEE` | Configured shipping fee | `9.99` |
| `FREE_SHIPPING_THRESHOLD` | Order subtotal threshold for free shipping | `100` |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Checkout Service database name | `ecommerce_checkout_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for checkout sessions | `mongodb://localhost:27017/ecommerce_checkout_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Use strong production secrets and keep JWT secrets, internal API keys and database credentials private. Configure explicit trusted CORS origins in production instead of using `*`.

---

## 🗄️ Database Setup

Checkout Service uses PostgreSQL and MongoDB for separate data storage responsibilities.

### 1. PostgreSQL Setup

PostgreSQL stores orders and order items.

**Step 1 – Create Database**

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_checkout_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-checkout-service` directory:

```bash
psql -U postgres -d ecommerce_checkout_db -f Database/SQL/postgresql.sql
```

The SQL initialization script creates the required checkout database structure.

### 2. MongoDB Setup

MongoDB stores checkout session information.

Initialize the MongoDB database:

```bash
mongosh ecommerce_checkout_nosql Database/NoSQL/mongodb.js
```

MongoDB connection URI:

```text
mongodb://localhost:27017/ecommerce_checkout_nosql
```

The initialization script prepares the MongoDB structures required by the service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text
redis://localhost:6379
```

Redis is used for caching checkout sessions and orders with the configured TTL.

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
| Checkout Service | `http://localhost:3006` |
| Health Check | `http://localhost:3006/health` |
| Swagger UI | `http://localhost:3006/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text
http://localhost:3006
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Checkout APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/v1/checkout/start` | Bearer JWT | Retrieve cart snapshot and create checkout session |
| `POST` | `/api/v1/checkout/place-order` | Bearer JWT | Create order, execute payment, clear cart and trigger notifications |
| `GET` | `/api/v1/checkout/orders/:orderId` | Bearer JWT (owner) | Retrieve order details for the authenticated owner |

---

## 🔐 Authentication & Authorization

Checkout Service uses JWT authentication to identify customers and protect checkout operations.

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

### JWT Verification Configuration

```env
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service
```

- `JWT_SECRET` must match the Auth Service signing secret.
- `JWT_ISSUER` identifies the expected JWT issuer.
- Order details are restricted to the authenticated order owner according to the API contract.

---

## 🔄 Checkout Workflow

Checkout Service orchestrates the checkout and order placement process by communicating with multiple independent microservices.

### 1. Checkout Session Initiation

**Endpoint:**

```http
POST /api/v1/checkout/start
```

The service:

1. Receives an authenticated customer request.
2. Retrieves the customer's cart from Cart Service.
3. Calculates the subtotal, tax, shipping fee and total.
4. Creates a checkout session.
5. Tracks checkout session information in MongoDB.

### 2. Order Placement

**Endpoint:**

```http
POST /api/v1/checkout/place-order
```

According to the documented workflow, successful payment triggers:

1. Order creation and persistence in PostgreSQL.
2. Payment execution through Payment Service.
3. Cart clearing through Cart Service.
4. Order history recording through Order History Service.
5. Order confirmation email dispatch through Notification Service.

### Checkout Workflow Diagram

```mermaid
flowchart TD
    Customer[Authenticated Customer]
    Start[Start Checkout]
    Cart[Cart Service]
    Pricing[Calculate Subtotal, Tax & Shipping]
    Session[Create Checkout Session]
    Place[Place Order]
    Payment[Payment Service]
    Order[(PostgreSQL - Orders)]
    Clear[Clear Cart]
    History[Order History Service]
    Email[Notification Service]
    Success[Checkout Complete]

    Customer --> Start
    Start --> Cart
    Cart --> Pricing
    Pricing --> Session
    Session --> Place
    Place --> Payment
    Payment --> Order
    Payment --> Clear
    Payment --> History
    Payment --> Email
    Clear --> Success
    History --> Success
    Email --> Success
```

---

## 🔗 Internal Microservice Communication

Checkout Service contains dedicated REST clients for communication with other microservices.

| Client File | Integrated Service | Port |
|---|---|---|
| `cart.client.js` | Cart Service | `3005` |
| `payment.client.js` | Payment Service | `3007` |
| `orderHistory.client.js` | Order History Service | `3008` |
| `notification.client.js` | Notification Service | `3009` |
| `product.client.js` | Product Service | Not specified in supplied configuration |

### Internal API Authentication

The environment configuration provides a shared internal API key:

```env
INTERNAL_API_KEY=replace-with-shared-internal-api-key
```

The actual authentication header and which client requests use it should follow the implementation of the respective service clients.

---

## 🧮 Checkout Pricing Configuration

Checkout pricing is controlled through environment variables.

```env
TAX_RATE=0.08
SHIPPING_FEE=9.99
FREE_SHIPPING_THRESHOLD=100
```

| Variable | Example | Purpose |
|---|---:|---|
| `TAX_RATE` | `0.08` | Configured tax rate |
| `SHIPPING_FEE` | `9.99` | Configured shipping fee |
| `FREE_SHIPPING_THRESHOLD` | `100` | Threshold for free shipping |

The Checkout Service performs pricing calculations on the server side rather than relying on frontend-submitted totals.

---

## ⏳ Checkout Session Configuration

Checkout session duration is configurable:

```env
CHECKOUT_SESSION_TTL_MINUTES=30
```

This value represents the configured checkout session validity duration in minutes.

MongoDB is used to track checkout session information.

---

## ⚡ Redis Caching

Checkout Service uses Redis cache-aside operations for:

- Checkout sessions.
- Orders.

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
http://localhost:3006/api-docs
```

Use Swagger UI to explore available checkout operations, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Client[Frontend / API Client]

    subgraph Checkout[Checkout Service - Port 3006]
        Routes[Checkout Routes]
        Controller[Checkout Controller]
        Service[Checkout Service]
        Middleware[Auth Middleware]
        OrderRepo[Order Repository]
        SessionRepo[Checkout Session Repository]
        Cache[Cache Service]
    end

    Cart[Cart Service]
    Payment[Payment Service]
    History[Order History Service]
    Notification[Notification Service]
    Product[Product Service]

    PostgreSQL[(PostgreSQL - Orders)]
    MongoDB[(MongoDB - Checkout Sessions)]
    Redis[(Redis Cache)]

    Client --> Routes
    Routes --> Middleware
    Middleware --> Controller
    Controller --> Service

    Service --> Cart
    Service --> Payment
    Service --> History
    Service --> Notification
    Service --> Product

    Service --> OrderRepo
    Service --> SessionRepo
    Service --> Cache

    OrderRepo --> PostgreSQL
    SessionRepo --> MongoDB
    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3006/health
```

Open Swagger UI:

```text
http://localhost:3006/api-docs
```

Test checkout session initiation, order placement and order retrieval using Swagger UI or an API client with a valid Bearer JWT.

---

## 🔒 Security Considerations

- Checkout operations require JWT authentication.
- JWT verification uses the shared Auth Service secret and configured issuer.
- Internal microservice communication uses environment-based configuration.
- Order details are protected by authenticated ownership checks.
- Pricing calculations are performed server-side.
- Database credentials and internal API keys must remain private.
- Production deployments should use HTTPS.
- Configure explicit trusted CORS origins for production.
- Never commit `.env` to version control.

---

## 👨‍💻 Development Notes

- Checkout Service independently manages checkout orchestration.
- Cart Service supplies the customer's cart snapshot.
- Payment Service handles payment execution.
- PostgreSQL stores orders and order items.
- MongoDB tracks checkout sessions.
- Order History Service records successful orders.
- Notification Service handles order confirmation email dispatch.
- Redis provides caching for checkout sessions and orders.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| Cart Integration | Cart Service |
| Payment Integration | Payment Service |
| Order History Integration | Order History Service |
| Email Integration | Notification Service |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Checkout & Order Orchestration Microservice**