# 🚀 NovaMart — E-Commerce Microservices Platform

A full-stack, multi-vendor e-commerce platform featuring a **React 18 + Vite + Tailwind CSS v4** marketplace storefront and Seller Studio, integrated with **9 independently deployable Node.js + Express microservices** backed by PostgreSQL, MongoDB, and Redis.

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    FE["🖥️ React Frontend\n(Vite :5173)"]

    AUTH["🔐 Auth\n(:3001)"]
    USER["👤 User Profile\n(:3002)"]
    SELLER["🏪 Seller Profile\n(:3003)"]
    PROD["📦 Product\n(:3004)"]
    CART["🛒 Cart\n(:3005)"]
    CHK["🧾 Checkout\n(:3006)"]
    PAY["💳 Payment\n(:3007)"]
    ORD["📋 Order History\n(:3008)"]
    NOTIF["🔔 Notification\n(:3009)"]

    FE -->|Runtime URLs\nconfig.json| AUTH
    FE --> USER
    FE --> SELLER
    FE --> PROD
    FE --> CART
    FE --> CHK
    FE --> PAY
    FE --> ORD

    AUTH -->|Internal API Key| NOTIF
    CHK -->|Bearer JWT| CART
    CHK -->|Bearer JWT| PAY
    CHK -->|Internal API Key| ORD
    CHK -->|Internal API Key| NOTIF
    PAY -->|Internal API Key| ORD
```

## 📁 Repository Structure

```text
Project-React-NodeJs-Microservices/
│
├── README.md
│
├── frontend-react/
│   ├── README.md
│   └── Structure.md
│
└── backend-nodejs-microservices/
    ├── README.md
    ├── Structure.md
    │
    ├── backend-auth-service/                 # Port 3001
    ├── backend-user-profile-service/         # Port 3002
    ├── backend-seller-profile-service/       # Port 3003
    ├── backend-product-service/              # Port 3004
    ├── backend-cart-service/                 # Port 3005
    ├── backend-checkout-service/             # Port 3006
    ├── backend-payment-service/              # Port 3007
    ├── backend-order-history-service/        # Port 3008
    └── backend-notification-service/         # Port 3009
```

Each frontend and backend component has its own documentation and detailed project structure.

---

## 🌐 Microservices Overview

| Service | Port | Primary Storage | Key Responsibilities | Documentation |
|---|---:|---|---|---|
| 🔐 Auth Service | `3001` | PostgreSQL, MongoDB, Redis | Registration, 6-digit OTP verification, JWT authentication, user/seller roles and sessions | [README](./backend-nodejs-microservices/backend-auth-service/README.md) |
| 👤 User Profile Service | `3002` | PostgreSQL, MongoDB, Redis | Customer profiles, preferences, profile photos and shipping addresses | [README](./backend-nodejs-microservices/backend-user-profile-service/README.md) |
| 🏪 Seller Profile Service | `3003` | PostgreSQL, MongoDB, Redis | Seller profiles, store settings, bank information and store logos | [README](./backend-nodejs-microservices/backend-seller-profile-service/README.md) |
| 📦 Product Service | `3004` | PostgreSQL, MongoDB, Redis | Standardized 10 categories, product CRUD, image uploads and reviews | [README](./backend-nodejs-microservices/backend-product-service/README.md) |
| 🛒 Cart Service | `3005` | PostgreSQL, MongoDB, Redis | Cart management, cart items and guest-to-user cart merge | [README](./backend-nodejs-microservices/backend-cart-service/README.md) |
| 🧾 Checkout Service | `3006` | PostgreSQL, MongoDB, Redis | Checkout sessions, tax/shipping calculations and order placement | [README](./backend-nodejs-microservices/backend-checkout-service/README.md) |
| 💳 Payment Service | `3007` | PostgreSQL, MongoDB, Redis | Mock payment gateway, payment records, transactions and gateway logs | [README](./backend-nodejs-microservices/backend-payment-service/README.md) |
| 📋 Order History Service | `3008` | PostgreSQL, MongoDB, Redis | Customer order history, seller orders and activity timelines | [README](./backend-nodejs-microservices/backend-order-history-service/README.md) |
| 🔔 Notification Service | `3009` | PostgreSQL, MongoDB, Redis | Internal OTP and order confirmation emails, notification logs | [README](./backend-nodejs-microservices/backend-notification-service/README.md) |

---

## ✅ Key Platform Features

- **🛍️ Storefront & Product Catalog (`/`, `/products`, `/products/:productId`):** Dynamic product catalog powered by Product Service, with search, category, price and stock filters, sorting, pagination and product reviews.

- **🏷️ Standardized Top 10 Categories:** 
  `Electronics`, `Fashion`, `Home & Kitchen`, `Beauty & Personal Care`, `Grocery & Food`, `Furniture`, `Sports & Fitness`, `Books & Stationery`, `Toys & Games`, and `Automotive`.

  The same category source and identifiers are used across the Main Navbar, Product Catalog filters and Seller Studio forms. No subcategories are used.

- **🔐 Role-Based Authentication (`/register`, `/seller/register`, `/verify-otp`):** Separate customer and seller registration flows, mandatory 6-digit email OTP verification, HS256 JWT authentication and protected frontend routes.

- **🛒 Shopping Cart & Checkout:** Cart management, checkout sessions, server-side tax and shipping calculations, order placement and payment processing.

- **🏪 Dedicated Seller Studio (`/seller/*`):** Protected seller workspace for dashboard KPIs, product creation and editing, image uploads, customer order inspection, storefront management and bank settings.

- **🌓 Dark & Light Mode (`ThemeContext`):** Persistent theme selection using `novamart_theme` in `localStorage`, with dark mode as the default.

- **⚙️ Language-Agnostic Runtime Configuration (`frontend-react/public/config/config.json`):** Backend service URLs are loaded at runtime, allowing backend implementations to be switched without recompiling the React frontend. Supports future Node.js, Python, Java, C#/.NET, Go, PHP and Rust implementations using the same API contracts.

- **🛡️ Infrastructure-Level Rate Limiting:** Application-level rate limiting has been removed from the backend services. Traffic limiting is intended to be handled at the infrastructure or edge layer, such as Cloudflare.

---

## 🗄️ Database & Caching Architecture

NovaMart uses three data technologies across its independent microservices.

| Technology | Purpose |
|---|---|
| PostgreSQL | Relational data such as users, profiles, products, carts, orders and payments |
| MongoDB | Document-based data such as sessions, OTPs, preferences, reviews and activity records |
| Redis | Cache-aside implementation for frequently accessed data |

Each microservice manages its own database configuration and initialization scripts.

---

## 🔄 Inter-Service Communication

Services communicate through HTTP-based REST APIs when required by business workflows.

| Source Service | Target Service | Purpose |
|---|---|---|
| Auth Service | Notification Service | OTP email delivery |
| Checkout Service | Cart Service | Retrieve cart information |
| Checkout Service | Payment Service | Initiate payment |
| Checkout Service | Order History Service | Record order information |
| Checkout Service | Notification Service | Send order confirmation |
| Payment Service | Order History Service | Record payment activity |

Protected internal endpoints use `x-internal-api-key` authentication where configured. User-authorized requests use Bearer JWT authentication.

---

## 🚀 Quick Start

### 1. Backend Microservices

Navigate to the backend directory:

```bash
cd backend-nodejs-microservices
```

Follow the [Backend README](./backend-nodejs-microservices/README.md) and individual service documentation to:

- Configure environment variables.
- Initialize PostgreSQL databases.
- Initialize MongoDB databases.
- Configure and start Redis.
- Install dependencies and start the required microservices.

### 2. React Frontend

Navigate to the frontend directory:

```bash
cd frontend-react
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

**Note:** Ensure the required backend services are running and `public/config/config.json` contains the correct service URLs.

---

## 📚 Documentation Index

### Frontend

- **[Frontend Architecture, API Contracts, Workflows & Cloning Guide](./frontend-react/README.md)**
- **[Frontend Folder & File Structure](./frontend-react/Structure.md)**

### Backend

- **[Backend Microservices Architecture & Overview](./backend-nodejs-microservices/README.md)**

### Individual Microservices

Each microservice has its own README containing its features, project structure, environment configuration, database setup, running instructions and API documentation.

---

© 2026 NovaMart — E-Commerce Microservices Platform. [Powered by AlokSDE](https://aloksde.com)
