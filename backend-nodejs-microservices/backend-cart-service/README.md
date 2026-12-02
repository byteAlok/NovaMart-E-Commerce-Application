# 🛒 NovaMart – Cart Service

Independent Shopping Cart Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-cart-service` |
| Service Port | `3005` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 🛍️ **Dual Storage Mode** – Supports authenticated customer carts and guest carts using separate databases.
- 👤 **Authenticated User Cart** – Stores cart items in PostgreSQL (`cart_items`) using Bearer JWT authentication.
- 🛒 **Guest Cart** – Stores temporary guest carts in MongoDB (`temp_carts`) using `x-guest-id`.
- 🔄 **Guest-to-User Cart Merge** – Merges guest cart items into an authenticated user's cart after login.
- 🧮 **Cart Calculations** – Computes line totals, item count and subtotal.
- ⚡ **Redis Caching** – Cache-aside strategy for user and guest carts.
- ⏳ **Automatic Guest Cart Expiry** – Guest carts automatically expire using MongoDB TTL indexes.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text
backend-cart-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, TTL indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL cart schema & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations for user and guest carts
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   └── cart.controller.js         # Cart HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT authentication and guest identification
│   │   └── error.middleware.js        # Centralized error handling
│   │
│   ├── repositories/
│   │   ├── cartItem.repository.js     # PostgreSQL cart item database operations
│   │   └── tempCart.repository.js     # MongoDB temporary guest cart operations
│   │
│   ├── routes/
│   │   ├── cart.routes.js             # Cart API route definitions
│   │   └── health.routes.js           # Service health-check route
│   │
│   ├── services/
│   │   └── cart.service.js            # Cart business logic, calculations & merge operations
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
└── README.md                          # Cart Service documentation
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

Run from the `backend-cart-service` directory:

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
PORT=3005
SERVICE_NAME=backend-cart-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service

# Guest Cart Configuration
GUEST_CART_TTL_DAYS=7

# PostgreSQL Configuration (Cart Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_cart_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Cart Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_cart_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Cart Service port | `3005` |
| `SERVICE_NAME` | Service identifier | `backend-cart-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Application logging level | `info` |

#### JWT Verification Configuration

| Variable | Description | Example |
|---|---|---|
| `JWT_SECRET` | Secret used to verify JWT signatures; must match Auth Service | Strong shared secret |
| `JWT_ISSUER` | Expected JWT issuer | `backend-auth-service` |

#### Guest Cart Configuration

| Variable | Description | Example |
|---|---|---|
| `GUEST_CART_TTL_DAYS` | Guest cart expiration duration in days | `7` |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Cart Service database name | `ecommerce_cart_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for guest carts | `mongodb://localhost:27017/ecommerce_cart_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Use strong production secrets and keep JWT secrets and database credentials private. Configure explicit trusted CORS origins in production instead of using `*`.

---

## 🗄️ Database Setup

Cart Service uses PostgreSQL and MongoDB for separate cart storage requirements.

### 1. PostgreSQL Setup

PostgreSQL stores authenticated customer cart items.

**Step 1 – Create Database**

```bash
psql -U postgres -c "CREATE DATABASE ecommerce_cart_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-cart-service` directory:

```bash
psql -U postgres -d ecommerce_cart_db -f Database/SQL/postgresql.sql
```

The SQL initialization script creates the required cart database structure.

### 2. MongoDB Setup

MongoDB stores temporary guest carts.

Initialize the MongoDB database:

```bash
mongosh ecommerce_cart_nosql Database/NoSQL/mongodb.js
```

MongoDB connection:

```text
mongodb://localhost:27017/ecommerce_cart_nosql
```

The initialization script prepares the MongoDB structures required by the service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text
redis://localhost:6379
```

Redis is used for cart caching with the configured TTL.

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
| Cart Service | `http://localhost:3005` |
| Health Check | `http://localhost:3005/health` |
| Swagger UI | `http://localhost:3005/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text
http://localhost:3005
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Cart APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/v1/cart` | Bearer JWT or `x-guest-id` | Retrieve active cart and calculated totals |
| `POST` | `/api/v1/cart/items` | Bearer JWT or `x-guest-id` | Add a product or increment its quantity |
| `PUT` | `/api/v1/cart/items/:productId` | Bearer JWT or `x-guest-id` | Update product quantity |
| `DELETE` | `/api/v1/cart/items/:productId` | Bearer JWT or `x-guest-id` | Remove a product from cart |
| `DELETE` | `/api/v1/cart` | Bearer JWT or `x-guest-id` | Clear the entire cart |
| `POST` | `/api/v1/cart/merge` | Bearer JWT + `guestId` | Merge guest cart into authenticated user cart |

---

## 🔐 Cart Identification & Authentication

Cart Service supports two cart ownership mechanisms.

### 1. Authenticated User Cart

Authenticated customers are identified through JWT authentication.

**Request Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Storage:**

```text
PostgreSQL
└── cart_items
```

Each authenticated customer's cart items are persisted in PostgreSQL.

### 2. Guest User Cart

Unauthenticated guests are identified through a guest UUID.

**Request Header:**

```http
x-guest-id: <UUID>
```

**Storage:**

```text
MongoDB
└── temp_carts
```

Guest carts are temporary and automatically expire according to the configured TTL.

---

## 🔄 Guest-to-User Cart Merge

Cart Service supports merging guest cart items into an authenticated customer's cart after login.

**Endpoint:**

```http
POST /api/v1/cart/merge
```

**Authentication:**

```http
Authorization: Bearer <JWT_TOKEN>
```

The request also requires the guest identifier (`guestId`) according to the API contract.

### Cart Merge Flow

```mermaid
flowchart TD
    Guest[Guest Customer]
    GuestCart[Guest Cart - MongoDB]
    Login[Customer Login]
    JWT[Authenticated JWT]
    Merge[POST /api/v1/cart/merge]
    UserCart[User Cart - PostgreSQL]
    Result[Merged Cart]

    Guest --> GuestCart
    Guest --> Login
    Login --> JWT
    JWT --> Merge
    GuestCart --> Merge
    Merge --> UserCart
    UserCart --> Result
```

The guest cart is merged into the authenticated user's cart so that shopping items can be carried forward after login.

---

## 🧮 Cart Calculations

Cart Service provides computed cart information:

- **Line Total:** Calculated total for each cart item.
- **Item Count:** Total quantity of items in the cart.
- **Subtotal:** Combined value of cart items.

These calculated values are included when retrieving the active cart.

---

## ⚡ Redis Caching

Cart Service uses Redis cache-aside operations for:

- Authenticated user carts.
- Guest user carts.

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
http://localhost:3005/api-docs
```

Use Swagger UI to explore the available cart operations, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid
flowchart TD
    Client[Frontend / API Client]

    subgraph Cart[Cart Service - Port 3005]
        Routes[Cart Routes]
        Controller[Cart Controller]
        Middleware[Auth Middleware]
        Service[Cart Service]
        CartRepo[Cart Item Repository]
        TempRepo[Temporary Cart Repository]
        Cache[Cache Service]
    end

    PostgreSQL[(PostgreSQL - cart_items)]
    MongoDB[(MongoDB - temp_carts)]
    Redis[(Redis Cache)]

    Client --> Routes
    Routes --> Middleware
    Middleware --> Controller
    Controller --> Service

    Service --> CartRepo
    Service --> TempRepo
    Service --> Cache

    CartRepo --> PostgreSQL
    TempRepo --> MongoDB
    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash
curl http://localhost:3005/health
```

Open Swagger UI:

```text
http://localhost:3005/api-docs
```

Test cart operations using Swagger UI or an API client with the appropriate authentication headers.

---

## 🔒 Security Considerations

- Authenticated carts use JWT-based customer identification.
- Guest carts use `x-guest-id` for guest identification.
- JWT verification uses the shared Auth Service secret and configured issuer.
- Database connections use environment-based configuration.
- Internal application data should not be exposed to unauthenticated users.
- Production deployments should use HTTPS.
- Sensitive environment variables must never be committed to version control.
- Configure explicit trusted CORS origins for production.

---

## 👨‍💻 Development Notes

- Cart Service independently manages shopping cart operations.
- PostgreSQL stores authenticated customer cart items.
- MongoDB stores temporary guest carts.
- Redis provides caching for both cart types.
- Guest carts support automatic expiration.
- Guest-to-user cart merging supports cart continuity after login.

---

## 📌 Service Summary

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Authenticated Cart Storage | PostgreSQL |
| Guest Cart Storage | MongoDB |
| Cache | Redis |
| Authentication | JWT |
| Guest Identification | UUID (`x-guest-id`) |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Shopping Cart Microservice**