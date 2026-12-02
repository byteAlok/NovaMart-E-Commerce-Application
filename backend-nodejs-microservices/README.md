# ⚙️ NovaMart – Node.js Microservices Backend

The NovaMart backend is built using a **Microservices Architecture**, where each business domain is handled by an independent Node.js service.

This repository contains the reference implementation using **Node.js, Express.js and ES Modules (`"type": "module"`)** for the **NovaMart E-Commerce Platform**.

Each microservice has its own application logic, database configuration, API routes, dependencies, environment configuration and documentation.

---

## 📁 Project Structure

```text
NodeJs-Microservice/
│
├── README.md
│
├── backend-auth-service/              # Port 3001
│   └── README.md
│
├── backend-user-profile-service/      # Port 3002
│   └── README.md
│
├── backend-seller-profile-service/    # Port 3003
│   └── README.md
│
├── backend-product-service/           # Port 3004
│   └── README.md
│
├── backend-cart-service/              # Port 3005
│   └── README.md
│
├── backend-checkout-service/           # Port 3006
│   └── README.md
│
├── backend-payment-service/            # Port 3007
│   └── README.md
│
├── backend-order-history-service/      # Port 3008
│   └── README.md
│
└── backend-notification-service/       # Port 3009
    └── README.md
```

> Each service contains its own `src/`, `Database/`, configuration files, `package.json`, `.env` and other required resources. Refer to its individual README for the complete internal project structure.

---

## 🧩 Microservices Overview

| # | Microservice | Folder | Port | Responsibility |
|---|---|---|---:|---|
| 1 | 🔐 Auth Service | `backend-auth-service` | 3001 | User/seller registration, OTP verification, login, JWT authentication and sessions |
| 2 | 👤 User Profile Service | `backend-user-profile-service` | 3002 | User profiles, preferences, shipping addresses and profile photos |
| 3 | 🏪 Seller Profile Service | `backend-seller-profile-service` | 3003 | Seller profiles, store settings, bank information and store logos |
| 4 | 📦 Product Service | `backend-product-service` | 3004 | Product management, categories, product images and reviews |
| 5 | 🛒 Cart Service | `backend-cart-service` | 3005 | Shopping cart and cart item management |
| 6 | 🧾 Checkout Service | `backend-checkout-service` | 3006 | Checkout sessions, order creation and checkout orchestration |
| 7 | 💳 Payment Service | `backend-payment-service` | 3007 | Payment processing simulation, transactions and payment status |
| 8 | 📋 Order History Service | `backend-order-history-service` | 3008 | Customer order history, seller orders and order activity timeline |
| 9 | 🔔 Notification Service | `backend-notification-service` | 3009 | OTP emails, order confirmation emails and notification logs |

---

## 🏗️ Overall Backend Architecture

Each microservice follows a domain-based architecture with independent application components.

The internal implementation varies according to the service's requirements, but the backend uses these architectural concepts:

- **Routes & Controllers:** Handle incoming HTTP requests and responses.
- **Service Layer:** Contains business logic and coordinates operations.
- **Repositories:** Handle database operations.
- **Configuration:** Manages environment variables and database connections.
- **Middleware:** Handles authentication, authorization, uploads and error handling where required.
- **Cache:** Redis-based caching where implemented.
- **Storage:** Local or AWS S3-based file storage where required.
- **Service Clients:** Enable communication between microservices where required.

---

## 🗄️ Database Architecture

Each microservice maintains its own database resources according to its business requirements.

| Technology | Purpose |
|---|---|
| PostgreSQL | Relational data such as users, profiles, products, carts, orders and payments |
| MongoDB | Document-based data such as sessions, preferences, reviews, checkout sessions and activity logs |
| Redis | Caching frequently accessed data |

**Database Isolation:** Each service has its own database configuration and initialization scripts under its respective `Database/` directory.

---

## 🔄 Inter-Service Communication

Microservices communicate with one another through HTTP-based REST API calls whenever a business workflow requires it.

Examples:

- **Auth → Notification:** Sends OTP email requests.
- **Checkout → Cart:** Retrieves cart information.
- **Checkout → Payment:** Initiates payment processing.
- **Checkout → Order History:** Records order information.
- **Checkout → Notification:** Requests order confirmation emails.
- **Payment → Order History:** Records payment activity.

Internal service communication uses configured service URLs and internal authentication where required.

---

## 🌐 API Standards & Security

- **Versioned API Prefix:** `/api/v1/...`
- **Health Check:** `GET /health` — checks PostgreSQL, MongoDB and Redis connectivity.
- **OpenAPI / Swagger:** `GET /api-docs` and `GET /api-docs.json`
- **User / Seller Authentication:** `Authorization: Bearer <jwt>` (HS256 signed, includes `sub`, `email`, `role`, `jti`).
- **Internal Service Authentication:** `x-internal-api-key: <INTERNAL_API_KEY>` for protected service-to-service calls.
- **Security Middleware:** Helmet, CORS, Zod request validation and bcryptjs password hashing.
- **Media Security:** `crossOriginResourcePolicy: 'cross-origin'` is configured on media-serving services (`3002`, `3003`, `3004`).
- **Environment Configuration:** Secrets and database credentials are managed through environment variables.
- **File Upload Validation:** Supported upload endpoints validate uploaded files.

### Edge Rate Limiting

Application-level rate limiting (`express-rate-limit` and OTP resend cooldowns) is intentionally omitted from all 9 services.

Rate limiting is enforced externally at the edge/proxy layer (e.g., Cloudflare).

---

## 🏷️ Standardized Product Categories

`backend-product-service` (`Database/SQL/postgresql.sql`) seeds and serves **10 standardized top-level categories**.

| # | Category | Slug | Category UUID |
|---|---|---|---|
| 1 | Electronics | `electronics` | `880e8400-e29b-41d4-a716-446655440001` |
| 2 | Fashion | `fashion` | `880e8400-e29b-41d4-a716-446655440010` |
| 3 | Home & Kitchen | `home-kitchen` | `880e8400-e29b-41d4-a716-446655440015` |
| 4 | Beauty & Personal Care | `beauty-personal-care` | `880e8400-e29b-41d4-a716-446655440019` |
| 5 | Grocery & Food | `grocery-food` | `880e8400-e29b-41d4-a716-446655440022` |
| 6 | Furniture | `furniture` | `880e8400-e29b-41d4-a716-446655440017` |
| 7 | Sports & Fitness | `sports-fitness` | `880e8400-e29b-41d4-a716-446655440020` |
| 8 | Books & Stationery | `books-stationery` | `880e8400-e29b-41d4-a716-446655440021` |
| 9 | Toys & Games | `toys-games` | `880e8400-e29b-41d4-a716-446655440024` |
| 10 | Automotive | `automotive` | `880e8400-e29b-41d4-a716-446655440025` |

---

## 📚 Individual Service Documentation

Every microservice has its own README containing detailed documentation, including:

- Complete project structure.
- Features and responsibilities.
- Environment variables.
- Database initialization and setup.
- Installation and execution commands.
- API endpoints and authentication requirements.
- Service-specific architecture.

Refer to the respective service README before configuring or running an individual microservice.

---

## 📚 Additional Documentation

- **[Backend Folder & Database Structure](./Structure.md)**
- **[Frontend Architecture & Complete API Contracts](../frontend-react/README.md)**

---

## 📌 Summary

NovaMart's Node.js backend consists of **9 independent microservices**, each responsible for a specific business domain.

This separation supports independent development, deployment, database management and future implementation of the same API contracts using other backend technologies.