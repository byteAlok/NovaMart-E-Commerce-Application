# 📦 NovaMart – Product Service

Independent Product Catalog & Reviews Microservice for the **NovaMart E-Commerce Microservices Backend**.

---

## 📌 Service Information

| Property | Details |
|---|---|
| Service Name | `backend-product-service` |
| Service Port | `3004` |
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| SQL Database | PostgreSQL |
| NoSQL Database | MongoDB |
| Cache | Redis |
| Authentication | JWT / Internal API Key |
| File Storage | Local / AWS S3 |
| API Documentation | Swagger / OpenAPI 3.0.3 |

---

## ✨ Features

- 🛍️ **Product Catalog CRUD** – Create, retrieve, update and delete products.
- 🔍 **Public Product Listing** – Supports search, category, price and stock filtering, sorting and pagination.
- 🏪 **Seller Product Management** – Sellers can manage their own products through a dedicated endpoint.
- 🔐 **Seller Authorization** – Product write operations require seller authentication and ownership verification.
- 🖼️ **Multi-Image Upload** – Supports uploading up to 5 product images per upload request.
- 🛡️ **File Validation** – Uses magic-byte validation to verify uploaded file content.
- 💾 **Multiple Storage Providers** – Supports local file storage by default and AWS S3 through a separate provider.
- ⭐ **Product Reviews** – Stores product reviews in MongoDB.
- 📊 **Rating Summary** – Provides rating breakdown and automatic SQL rating summary synchronization.
- ⚡ **Redis Caching** – Cache-aside strategy for categories, product details and review summaries.
- 📚 **API Documentation** – Interactive Swagger UI with OpenAPI 3.0.3 specification.

---

## 📁 Folder Structure

```text id="4kw9vh"
backend-product-service/
├── Database/
│   ├── NoSQL/
│   │   └── mongodb.js                 # MongoDB collections, indexes & initialization
│   └── SQL/
│       └── postgresql.sql             # PostgreSQL product schema & initialization
│
├── src/
│   ├── cache/
│   │   └── cache.service.js           # Redis cache operations
│   │
│   ├── config/
│   │   ├── cache.js                   # Redis connection configuration
│   │   ├── env.js                     # Environment variable loading & validation
│   │   ├── nosql.js                   # MongoDB connection configuration
│   │   └── sql.js                     # PostgreSQL connection configuration
│   │
│   ├── controllers/
│   │   ├── product.controller.js      # Product HTTP request handlers
│   │   └── review.controller.js       # Review HTTP request handlers
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js         # JWT and internal authentication middleware
│   │   ├── error.middleware.js        # Centralized error handling
│   │   └── upload.middleware.js       # Product image upload handling & validation
│   │
│   ├── repositories/
│   │   ├── product.repository.js      # PostgreSQL product database operations
│   │   └── review.repository.js       # MongoDB review database operations
│   │
│   ├── routes/
│   │   ├── health.routes.js           # Service health-check route
│   │   ├── product.routes.js          # Product API route definitions
│   │   └── review.routes.js           # Review API route definitions
│   │
│   ├── services/
│   │   ├── product.service.js         # Product business logic
│   │   └── review.service.js          # Review and rating summary business logic
│   │
│   ├── storage/
│   │   ├── local.provider.js          # Local filesystem storage provider
│   │   ├── s3.provider.js             # AWS S3 storage provider
│   │   └── storage.service.js         # Storage provider selection & operations
│   │
│   ├── utils/
│   │   └── logger.js                  # Application logging utility
│   │
│   ├── app.js                         # Express application, middleware & route registration
│   └── server.js                      # Database connections and HTTP server startup
│
├── uploads/
│   └── products/                      # Locally uploaded product images
│
├── .env.example                       # Environment variable configuration template
├── package-lock.json                  # Locked dependency versions
├── package.json                       # Dependencies and npm scripts
└── README.md                          # Product Service documentation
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

- AWS S3 credentials and bucket configuration are required only when `STORAGE_PROVIDER=s3`.
- Local storage is the default provider.
- An AWS account with appropriate S3 permissions is required for S3-based storage.

---

## 📦 Installation & Configuration

### 1. Install Dependencies

Run from the `backend-product-service` directory:

```bash id="s3u6xv"
npm install
```

### 2. Create Environment File

Create `.env` from the provided template:

```bash id="o8v0a9"
cp .env.example .env
```

For Windows PowerShell:

```powershell id="y8l5tw"
Copy-Item .env.example .env
```

### 3. Configure Environment Variables

Update `.env` according to your local environment.

```env id="v2njgf"
# Server Configuration
NODE_ENV=development
PORT=3004
SERVICE_NAME=backend-product-service
CORS_ORIGIN=*
LOG_LEVEL=info

# JWT Verification Configuration (must match Auth Service)
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service
INTERNAL_API_KEY=replace-with-shared-internal-api-key

# Storage Configuration (local | s3)
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=uploads
LOCAL_PUBLIC_BASE_URL=/uploads
MAX_FILE_SIZE_MB=5
MAX_PRODUCT_IMAGES=5

# AWS S3 Configuration (required only when STORAGE_PROVIDER=s3)
AWS_REGION=us-east-1
AWS_S3_BUCKET=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_PUBLIC_URL=

# PostgreSQL Configuration (Product Service SQL DB)
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_product_db
PG_USER=postgres
PG_PASSWORD=postgres
PG_SSL=false
PG_POOL_MAX=10

# MongoDB Configuration (Product Service NoSQL DB)
MONGO_URI=mongodb://localhost:27017/ecommerce_product_nosql

# Redis Cache Configuration
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

### 🔐 Environment Variables Reference

#### Server Configuration

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Product Service port | `3004` |
| `SERVICE_NAME` | Service identifier | `backend-product-service` |
| `CORS_ORIGIN` | Allowed frontend origins | `*` |
| `LOG_LEVEL` | Application logging level | `info` |

#### JWT & Internal Authentication

| Variable | Description | Example |
|---|---|---|
| `JWT_SECRET` | Secret used to verify JWT signatures; must match Auth Service | Strong shared secret |
| `JWT_ISSUER` | Expected JWT issuer | `backend-auth-service` |
| `INTERNAL_API_KEY` | Shared key for internal service authentication | Strong shared key |

#### Storage Configuration

| Variable | Description | Example |
|---|---|---|
| `STORAGE_PROVIDER` | Selects the storage provider | `local` or `s3` |
| `LOCAL_UPLOAD_DIR` | Local upload directory | `uploads` |
| `LOCAL_PUBLIC_BASE_URL` | Public URL prefix for local uploads | `/uploads` |
| `MAX_FILE_SIZE_MB` | Maximum allowed image size in MB | `5` |
| `MAX_PRODUCT_IMAGES` | Maximum product images per upload | `5` |

#### AWS S3 Configuration

These variables are required only when `STORAGE_PROVIDER=s3`.

| Variable | Description | Example |
|---|---|---|
| `AWS_REGION` | AWS region containing the S3 bucket | `us-east-1` |
| `AWS_S3_BUCKET` | S3 bucket name | Your bucket name |
| `AWS_ACCESS_KEY_ID` | AWS access key ID | IAM access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key | IAM secret key |
| `AWS_S3_PUBLIC_URL` | Public base URL for uploaded S3 objects | Your S3 public URL |

#### PostgreSQL Configuration

| Variable | Description | Example |
|---|---|---|
| `PG_HOST` | PostgreSQL server hostname | `localhost` |
| `PG_PORT` | PostgreSQL server port | `5432` |
| `PG_DATABASE` | Product Service database name | `ecommerce_product_db` |
| `PG_USER` | PostgreSQL username | `postgres` |
| `PG_PASSWORD` | PostgreSQL password | Your database password |
| `PG_SSL` | Enable or disable PostgreSQL SSL | `false` |
| `PG_POOL_MAX` | Maximum PostgreSQL connection pool size | `10` |

#### MongoDB Configuration

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection URI for product reviews | `mongodb://localhost:27017/ecommerce_product_nosql` |

#### Redis Cache Configuration

| Variable | Description | Example |
|---|---|---|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `CACHE_TTL_SECONDS` | Cache expiration duration in seconds | `300` |

> **Security Note:** Never commit `.env` to GitHub. Keep JWT secrets, internal API keys, AWS credentials and database credentials private. For production AWS deployments, prefer IAM roles over long-lived access keys where supported by the storage provider implementation.

---

## 🗄️ Database Setup

Product Service uses PostgreSQL and MongoDB for separate data storage responsibilities.

### 1. PostgreSQL Setup

PostgreSQL stores product catalog information and rating summary data.

**Step 1 – Create Database**

```bash id="a8x0pv"
psql -U postgres -c "CREATE DATABASE ecommerce_product_db;"
```

**Step 2 – Initialize Database Schema**

Run from the `backend-product-service` directory:

```bash id="j3l6xh"
psql -U postgres -d ecommerce_product_db -f Database/SQL/postgresql.sql
```

The SQL initialization script prepares the product database structure.

### 2. MongoDB Setup

MongoDB stores product reviews.

**Initialize MongoDB:**

```bash id="e3z4yh"
mongosh ecommerce_product_nosql Database/NoSQL/mongodb.js
```

**MongoDB Connection URI:**

```text id="b2n0pg"
mongodb://localhost:27017/ecommerce_product_nosql
```

**MongoDB Collection:**

```text id="x8c2za"
reviews
```

The initialization script prepares the MongoDB structures used by Product Service.

**Note:** The MongoDB URI is a connection string, not a terminal command. The `mongosh` command executes the initialization script.

### 3. Redis Setup

Ensure Redis is running and accessible through:

```text id="p3v7nq"
redis://localhost:6379
```

Redis is used for caching categories, product details and review summaries.

---

## 🚀 Running the Service

### Development Mode

```bash id="f2n7mw"
npm run dev
```

### Production Mode

```bash id="c5k0zt"
npm start
```

### Service URLs

| Resource | URL |
|---|---|
| Product Service | `http://localhost:3004` |
| Health Check | `http://localhost:3004/health` |
| Swagger UI | `http://localhost:3004/api-docs` |

---

## 🔌 API Endpoints

Base URL:

```text id="n4v7qb"
http://localhost:3004
```

### Health API

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check service health status |

### Category APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/v1/categories` | Public | Retrieve product categories |

### Product APIs

| Method | Endpoint | Authentication / Role | Description |
|---|---|---|---|
| `GET` | `/api/v1/products` | Public | Search, filter, sort and paginate active products |
| `GET` | `/api/v1/products/seller/me` | Bearer JWT (`seller`) | Retrieve authenticated seller's products |
| `GET` | `/api/v1/products/:productId` | Public | Retrieve product details |
| `POST` | `/api/v1/products` | Bearer JWT (`seller`) | Create a product |
| `PUT` | `/api/v1/products/:productId` | Bearer JWT (seller owner) | Update own product |
| `DELETE` | `/api/v1/products/:productId` | Bearer JWT (seller owner) | Delete own product |

### Product Image APIs

| Method | Endpoint | Authentication / Role | Description |
|---|---|---|---|
| `POST` | `/api/v1/products/:productId/images` | Bearer JWT (seller owner) | Upload product images using the `images` field |
| `DELETE` | `/api/v1/products/:productId/images/:imageId` | Bearer JWT (seller owner) | Delete a product image |

### Product Review APIs

| Method | Endpoint | Authentication / Role | Description |
|---|---|---|---|
| `GET` | `/api/v1/products/:productId/reviews` | Public | Retrieve product reviews and rating summary |
| `POST` | `/api/v1/products/:productId/reviews` | Bearer JWT | Create a product review |
| `PUT` | `/api/v1/products/:productId/reviews/:reviewId` | Bearer JWT (author) | Update own review |
| `DELETE` | `/api/v1/products/:productId/reviews/:reviewId` | Bearer JWT (author) | Delete own review |

---

## 🔐 Authentication & Authorization

Product Service uses JWT authentication to identify users and enforce seller-specific authorization.

### JWT Configuration

```env id="c9r2xm"
JWT_SECRET=replace-with-strong-32-plus-char-jwt-secret
JWT_ISSUER=backend-auth-service
```

**Authorization Header:**

```http id="z7v4np"
Authorization: Bearer <JWT_TOKEN>
```

- `JWT_SECRET` must match the Auth Service signing secret.
- `JWT_ISSUER` identifies the expected JWT issuer.
- Product write operations require seller authentication.
- Sellers can update or delete only their own products.
- Review updates and deletions require the authenticated review author.

### Internal API Authentication

The service also has an internal API key configuration:

```env id="q2w5fz"
INTERNAL_API_KEY=replace-with-shared-internal-api-key
```

Its exact route-level usage should follow the authentication middleware and route implementation.

---

## 🛍️ Product Catalog

Product Service provides public product catalog access.

### Public Product Listing

```http id="k2p5vx"
GET /api/v1/products
```

Supported listing capabilities:

- Product search.
- Category filtering.
- Price filtering.
- Stock filtering.
- Sorting.
- Pagination.
- Active product listing.

### Seller Product Management

```http id="f5m1qw"
GET /api/v1/products/seller/me
```

This endpoint retrieves the authenticated seller's own products.

Product creation, updates and deletion are protected by seller authentication and ownership checks.

---

## 🖼️ Product Image Upload & Storage

Product Service supports multi-image uploads through a configurable storage provider.

### Upload Endpoint

```http id="j4n7vb"
POST /api/v1/products/:productId/images
```

**Upload Field:**

```text id="p7x2km"
images
```

### Upload Configuration

```env id="x5q9fw"
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=uploads
LOCAL_PUBLIC_BASE_URL=/uploads
MAX_FILE_SIZE_MB=5
MAX_PRODUCT_IMAGES=5
```

| Variable | Purpose |
|---|---|
| `STORAGE_PROVIDER` | Select local or S3 storage |
| `LOCAL_UPLOAD_DIR` | Local upload directory |
| `LOCAL_PUBLIC_BASE_URL` | Public URL prefix for local images |
| `MAX_FILE_SIZE_MB` | Maximum allowed file size |
| `MAX_PRODUCT_IMAGES` | Maximum number of product images |

The upload middleware also uses magic-byte validation to check file content.

### Supported Storage Providers

#### 1. Local Storage

**Configuration:**

```env id="n3k8vq"
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=uploads
LOCAL_PUBLIC_BASE_URL=/uploads
```

Uploaded product images are stored under:

```text id="m7p2vx"
uploads/
└── products/
    ├── product-image-1.png
    ├── product-image-2.jpg
    └── product-image-3.webp
```

Local storage is the default provider.

#### 2. AWS S3 Storage

**Configuration:**

```env id="c2f6zm"
STORAGE_PROVIDER=s3

AWS_REGION=us-east-1
AWS_S3_BUCKET=your-s3-bucket-name
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_PUBLIC_URL=your-s3-public-url
```

When `STORAGE_PROVIDER=s3`, the S3 storage provider is selected instead of local storage.

**Important:** S3 configuration is required only when using AWS S3. Keep AWS credentials private and never expose them through frontend configuration or public repositories.

---

## ⭐ Product Reviews & Ratings

Product Service manages product reviews using MongoDB.

**MongoDB Collection:**

```text id="w3k6pb"
reviews
```

### Review Operations

- Retrieve product reviews.
- Create a review.
- Update an existing review.
- Delete an existing review.
- Retrieve rating breakdown.

### Rating Summary Synchronization

The service supports automatic synchronization of SQL rating summary data when reviews are changed.

The review data is stored in MongoDB, while the corresponding rating summary is synchronized with SQL storage.

---

## ⚡ Redis Caching

Product Service uses Redis cache-aside operations for:

- Product categories.
- Product details.
- Review summaries.

**Configuration:**

```env id="r8m3vz"
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300
```

The cache expiration duration is configurable through `CACHE_TTL_SECONDS`.

---

## 📖 API Documentation

Interactive API documentation is available through Swagger UI:

```text id="f6p9wk"
http://localhost:3004/api-docs
```

Use Swagger UI to explore product operations, image uploads, review endpoints, authentication requirements, request parameters and API responses.

---

## 🏗️ Service Architecture

```mermaid id="u3q7mx"
flowchart TD
    Client[Frontend / API Client]

    subgraph Product[Product Service - Port 3004]
        ProductRoutes[Product Routes]
        ReviewRoutes[Review Routes]
        Auth[JWT / Authorization Middleware]
        Upload[Upload Middleware]
        ProductController[Product Controller]
        ReviewController[Review Controller]
        ProductService[Product Service]
        ReviewService[Review Service]
        ProductRepo[Product Repository]
        ReviewRepo[Review Repository]
        Storage[Storage Service]
        Local[Local Provider]
        S3[S3 Provider]
        Cache[Cache Service]
    end

    PostgreSQL[(PostgreSQL - Products & Rating Summary)]
    MongoDB[(MongoDB - Reviews)]
    Redis[(Redis Cache)]
    LocalFiles[(Local Uploads)]
    S3Bucket[(AWS S3 Bucket)]

    Client --> ProductRoutes
    Client --> ReviewRoutes

    ProductRoutes --> Auth
    ProductRoutes --> Upload
    ProductRoutes --> ProductController
    ReviewRoutes --> Auth
    ReviewRoutes --> ReviewController

    ProductController --> ProductService
    ReviewController --> ReviewService

    ProductService --> ProductRepo
    ProductService --> Storage
    ProductService --> Cache

    ReviewService --> ReviewRepo
    ReviewService --> ProductRepo
    ReviewService --> Cache

    ProductRepo --> PostgreSQL
    ReviewRepo --> MongoDB

    Storage --> Local
    Storage --> S3
    Local --> LocalFiles
    S3 --> S3Bucket

    Cache --> Redis
```

---

## 🧪 Testing

Verify the service health endpoint:

```bash id="g7p3vz"
curl http://localhost:3004/health
```

Open Swagger UI:

```text id="q5m9kw"
http://localhost:3004/api-docs
```

Test the following operations using Swagger UI or an API client:

- Public product listing and filtering.
- Product detail retrieval.
- Seller product creation and updates.
- Product image uploads.
- Product review creation and management.
- Rating summary retrieval.

Use a valid Bearer JWT for protected operations.

---

## 🔒 Security Considerations

- Product write operations require seller authentication.
- Product updates and deletions enforce seller ownership.
- Image uploads use magic-byte validation.
- Maximum file size and image count are configurable.
- JWT verification uses the shared Auth Service secret and configured issuer.
- Review updates and deletions require author authorization.
- AWS credentials must remain private.
- Production deployments should use HTTPS.
- Configure explicit trusted CORS origins for production.
- Never commit `.env` to version control.

---

## 👨‍💻 Development Notes

- Product Service independently manages product catalog and reviews.
- PostgreSQL stores product information and rating summary data.
- MongoDB stores product reviews.
- Redis caches categories, product details and review summaries.
- Local storage is the default image storage provider.
- AWS S3 is available through a dedicated storage provider.
- Seller authorization protects product write operations.
- Image uploads support up to five images per upload request.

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
| Internal Authentication | API Key Configuration |
| Image Storage | Local / AWS S3 |
| Upload Validation | Magic-byte Validation |
| Product Reviews | MongoDB |
| Rating Summary | PostgreSQL |
| API Documentation | Swagger / OpenAPI |

---

**NovaMart – Independent Product Catalog & Reviews Microservice**