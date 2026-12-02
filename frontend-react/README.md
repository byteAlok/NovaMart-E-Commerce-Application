# 🚀 NovaMart — Frontend Architecture, API Contracts & Developer Guide

NovaMart is a multi-vendor e-commerce marketplace featuring a customer storefront and Seller Management Studio, built using **React 18, Vite 6 and Tailwind CSS v4**.

The frontend follows a **backend-language-agnostic architecture**. It communicates with backend services through standardized REST API contracts and loads their URLs dynamically through a runtime configuration file.

The same frontend can work with backend implementations built using Node.js, Python, Java, C#/.NET, Go, PHP, Rust or other technologies without changing the frontend application code, provided the API contracts remain compatible.

---

## 📋 Table of Contents

- [Technology Stack & Overview](#-technology-stack--overview)
- [Frontend Architecture](#-frontend-architecture)
- [Application Routes](#-application-routes)
- [Shared Components, Contexts & Hooks](#-shared-components-contexts--hooks)
- [Service-Wise API Documentation](#-service-wise-api-documentation)
- [Cross-Technology Backend API Contracts](#-cross-technology-backend-api-contracts)
- [Authentication & Authorization](#-authentication--authorization)
- [Shopping Cart & Guest Behavior](#-shopping-cart--guest-behavior)
- [Runtime Configuration & Environment Variables](#-runtime-configuration--environment-variables)
- [Database, Cache & File Upload Expectations](#-database-cache--file-upload-expectations)
- [Complete Business Workflows](#-complete-business-workflows)
- [Standardized Top 10 Categories](#-standardized-top-10-categories)
- [Installation & Local Development](#-installation--local-development)
- [Production Build & Deployment](#-production-build--deployment)
- [Troubleshooting](#-troubleshooting)
- [Technology Migration & Frontend Cloning Guide](#-technology-migration--frontend-cloning-guide)

---

## 🚀 Technology Stack & Overview

| Dependency / Tool | Version | Purpose |
|---|---|---|
| React / React DOM | `^18.3.1` | Component-based UI and declarative state management |
| React Router DOM | `^6.28.0` | Client-side routing, nested layouts and navigation |
| Tailwind CSS | `^4.3.5` | Utility-first styling and responsive design |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind CSS integration with Vite |
| Lucide React | `^0.468.0` | UI icons and visual indicators |
| Vite | `^6.0.3` | Development server and production bundling |
| `@vitejs/plugin-react` | `^4.3.4` | React integration with Vite |

### Network & State Management

- **HTTP Requests:** Native browser `fetch` API.
- **Request Timeout:** `AbortSignal.timeout()`.
- **Shared HTTP Client:** `src/api/httpClient.js`.
- **Global State:** React Context API.
- **Routing:** React Router DOM.
- **Persistent Client State:** Browser `localStorage`.

No Axios or external global-state management library is required by the current implementation.

---

## 🏗️ Frontend Architecture

### 1. Application Entry Points

The frontend application starts through the following files:

| File | Responsibility |
|---|---|
| `index.html` | HTML entry point |
| `src/main.jsx` | Loads runtime configuration and mounts React |
| `src/App.jsx` | Composes application providers and routes |
| `src/App.css` | Global styling and Tailwind CSS import |
| `src/config/loadConfig.js` | Loads and exposes runtime configuration |

### 2. Application Initialization

Before rendering the React application, `main.jsx` loads the runtime configuration.

The initialization sequence is:

1. Browser loads `index.html`.
2. `main.jsx` calls `loadConfig()`.
3. `loadConfig()` fetches `/config/config.json`.
4. Configuration is validated and made available to the application.
5. React application mounts after successful configuration loading.
6. If the configuration is missing or invalid, a configuration error screen is displayed.

### 3. Provider Hierarchy

`App.jsx` composes application-wide providers in the following order:

```text
ThemeProvider
    └── BrowserRouter
          └── AuthProvider
                └── CartProvider
                      └── AppRoutes
```

`CartProvider` is inside `AuthProvider` so that cart operations can respond to authentication changes, including login, logout and session expiration.

### 4. Frontend Architecture Flow

```mermaid
flowchart TD
    A["Browser"] --> B["index.html"]
    B --> C["main.jsx"]
    C --> D["loadConfig.js"]
    D --> E["config.json"]
    E --> F["App.jsx"]
    F --> G["Context Providers"]
    G --> H["AppRoutes"]
    H --> I["Pages & Components"]
    I --> J["API Modules"]
    J --> K["httpClient.js"]
    K --> L["Runtime Service URLs"]
    L --> M["Backend REST APIs"]
```

See [Structure.md](./Structure.md) for the complete frontend folder and file structure.

---

## 🧭 Application Routes

The application provides separate customer, seller and authentication experiences.

### Customer & Public Routes

| Route | Access | Layout | Page |
|---|---|---|---|
| `/` | Public | UserLayout | HomePage |
| `/products` | Public | UserLayout | ProductListPage |
| `/products/:productId` | Public | UserLayout | ProductDetailPage |
| `/cart` | Public / Guest or Authenticated | UserLayout | CartPage |
| `/login` | Public | UserLayout | LoginPage |
| `/register` | Public | UserLayout | RegisterPage |
| `/verify-otp` | Public | UserLayout | VerifyOtpPage |

### Account Routes

| Route | Access | Page |
|---|---|---|
| `/checkout` | Authenticated | CheckoutPage |
| `/payment/:orderId` | Authenticated | PaymentPage |
| `/orders` | Authenticated | OrderHistoryPage |
| `/profile` | Authenticated | UserProfilePage |
| `/unauthorized` | Public | UnauthorizedPage |
| `*` | Public | NotFoundPage |

### Seller Routes

| Route | Access | Page |
|---|---|---|
| `/seller/login` | Public | SellerLoginPage |
| `/seller/register` | Public | SellerRegisterPage |
| `/seller` | Seller only | Redirects to `/seller/dashboard` |
| `/seller/dashboard` | Seller only | SellerDashboardPage |
| `/seller/products` | Seller only | SellerProductsPage |
| `/seller/products/new` | Seller only | SellerProductFormPage |
| `/seller/products/:productId/edit` | Seller only | SellerProductFormPage |
| `/seller/orders` | Seller only | SellerOrdersPage |
| `/seller/profile` | Seller only | SellerProfilePage |

### ProtectedRoute

`ProtectedRoute.jsx` manages access to protected pages.

Its responsibilities include:

- Checking authentication state.
- Displaying a full-page loader while authentication is being validated.
- Redirecting unauthenticated customers to `/login`.
- Redirecting unauthenticated sellers to `/seller/login`.
- Preserving the requested destination through router state.
- Redirecting authenticated users with unauthorized roles to `/unauthorized`.

### Keyed Product Form Isolation

The Add Product and Edit Product routes use separate React keys.

This ensures that:

- Opening Add Product creates a fresh form.
- Opening Edit Product loads the selected product.
- Switching between products does not reuse stale form state.

---

## 🧩 Shared Components, Contexts & Hooks

### 1. Layout Components

| Component | Responsibility |
|---|---|
| `UserLayout.jsx` | Customer storefront layout, navigation, search, cart and footer |
| `SellerLayout.jsx` | Seller Studio sidebar, header and main content layout |

**UserLayout includes:**

- Brand logo and product search.
- Theme toggle.
- Customer profile dropdown or authentication links.
- Seller Studio navigation.
- Cart item count.
- Responsive category navigation.
- Mobile navigation drawer.
- Footer and brand attribution.

**SellerLayout includes:**

- Dashboard navigation.
- My Products.
- Add Product.
- Seller Orders.
- Store Profile & Settings.
- Back to Storefront.
- Sign Out.
- Responsive sidebar and theme toggle.

### 2. Common Components

| Component | Responsibility |
|---|---|
| `Alert.jsx` | Info, success, warning and danger messages |
| `BrandAttribution.jsx` | Powered by AlokSDE attribution |
| `CategorySelect.jsx` | Searchable standardized category selector |
| `EmptyState.jsx` | Empty data and no-result states |
| `Loader.jsx` | Loading indicators |
| `MediaImage.jsx` | Image loading and broken-image fallback |
| `OrderDetailsPanel.jsx` | Detailed order information and activity timeline |
| `Pagination.jsx` | Paginated data navigation |
| `StatusBadge.jsx` | Order and payment status indicators |
| `ThemeToggle.jsx` | Dark/light theme switch |

### 3. Product Components

| Component | Responsibility |
|---|---|
| `ProductCard.jsx` | Product image, title, category, rating, stock and price |
| `ProductReviews.jsx` | Review listing, rating summary and review management |

### 4. Context Providers

| Context | Main Responsibility |
|---|---|
| `AuthContext.jsx` | Authentication, registration, OTP, login, logout and session validation |
| `CartContext.jsx` | Cart state, items, subtotal, quantity and cart operations |
| `ThemeContext.jsx` | Dark/light mode and persistent theme selection |

### 5. Custom Hooks

| Hook | Responsibility |
|---|---|
| `useAsync.js` | Reusable asynchronous operation state |
| `useAuth.js` | Access authentication context |
| `useCart.js` | Access cart context |
| `useTheme.js` | Access theme context |

### 6. Utility Files

| File | Responsibility |
|---|---|
| `constants.js` | Brand information, categories, roles and application constants |
| `formatters.js` | Currency, date and error message formatting |
| `tokenStorage.js` | Authentication token and user information storage |
| `validators.js` | Email, password, OTP and image validation |

---

## 🌐 Service-Wise API Documentation

The frontend communicates with backend services through centralized API modules.

All HTTP requests pass through:

```text
src/api/httpClient.js
```

The shared client handles:

- Runtime service URL resolution.
- HTTP methods and request headers.
- Bearer token attachment.
- Guest identification where supported by the cart contract.
- JSON and multipart requests.
- Request timeouts.
- API error handling.
- Global authentication handling for HTTP 401 responses.

### Standard API Response Format

**Success Response**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 12,
      "totalItems": 42,
      "totalPages": 4,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

**Error Response**

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  }
}
```

These are the expected response contracts. A backend implementation must preserve the fields consumed by the frontend.

### 1. 🔐 Authentication Service

**Runtime key:** `services.auth`

**Default URL:** `http://localhost:3001`

**Frontend module:** `src/api/auth.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | `email, password, fullName, role?` | RegisterPage, SellerRegisterPage |
| POST | `/api/v1/auth/verify-otp` | Public | `email, otp` | VerifyOtpPage |
| POST | `/api/v1/auth/resend-otp` | Public | `email` | VerifyOtpPage |
| POST | `/api/v1/auth/login` | Public | `email, password, role?` | LoginPage, SellerLoginPage |
| POST | `/api/v1/auth/logout` | Bearer JWT | None | UserLayout, SellerLayout |
| GET | `/api/v1/auth/me` | Bearer JWT | None | AuthContext |

**Important response expectations:**

- Registration returns the user and OTP expiry information.
- OTP verification confirms the email address.
- Login returns `accessToken`, `tokenType`, `expiresIn` and user information.
- `/me` returns the authenticated user's information.
- Logout revokes the current authenticated session.

### 2. 👤 User Profile Service

**Runtime key:** `services.userProfile`

**Default URL:** `http://localhost:3002`

**Frontend module:** `src/api/userProfile.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| GET | `/api/v1/users/profile` | Bearer JWT | None | UserProfilePage |
| PUT | `/api/v1/users/profile` | Bearer JWT | `firstName, lastName, phone, dateOfBirth, gender, preferences` | UserProfilePage |
| POST | `/api/v1/users/profile/photo` | Bearer JWT | Multipart field `photo` | UserProfilePage |
| GET | `/api/v1/users/addresses` | Bearer JWT | None | UserProfilePage, CheckoutPage |
| POST | `/api/v1/users/addresses` | Bearer JWT | Address fields | UserProfilePage |
| PUT | `/api/v1/users/addresses/:addressId` | Bearer JWT | Address fields | UserProfilePage |
| PATCH | `/api/v1/users/addresses/:addressId/default` | Bearer JWT | None | UserProfilePage |
| DELETE | `/api/v1/users/addresses/:addressId` | Bearer JWT | None | UserProfilePage |

**Address fields:**

```json
{
  "label": "Home",
  "recipientName": "Customer Name",
  "phone": "9876543210",
  "streetLine1": "Street address",
  "streetLine2": "Optional address",
  "city": "City",
  "state": "State",
  "postalCode": "Postal code",
  "country": "Country",
  "isDefault": true
}
```

### 3. 🏪 Seller Profile Service

**Runtime key:** `services.sellerProfile`

**Default URL:** `http://localhost:3003`

**Frontend module:** `src/api/sellerProfile.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| GET | `/api/v1/sellers/profile` | Bearer JWT (seller) | None | SellerDashboardPage, SellerProfilePage |
| PUT | `/api/v1/sellers/profile` | Bearer JWT (seller) | Store and business information | SellerProfilePage |
| POST | `/api/v1/sellers/profile/logo` | Bearer JWT (seller) | Multipart field `logo` | SellerProfilePage |
| GET | `/api/v1/sellers/:sellerId/store` | Public | None | ProductDetailPage |

The private seller profile supports storefront information and bank information. Sensitive bank and tax information must not be exposed through the public storefront endpoint.

### 4. 📦 Product Service

**Runtime key:** `services.product`

**Default URL:** `http://localhost:3004`

**Frontend module:** `src/api/product.api.js`

| Method | Endpoint | Authentication | Parameters / Body | Used By |
|---|---|---|---|---|
| GET | `/api/v1/categories` | Public | None | UserLayout, ProductListPage, SellerProductFormPage |
| GET | `/api/v1/products` | Public | `page, limit, search, categoryId, minPrice, maxPrice, inStock, sortBy, sortOrder` | HomePage, ProductListPage |
| GET | `/api/v1/products/seller/me` | Seller JWT | `page, limit` | SellerDashboardPage, SellerProductsPage |
| GET | `/api/v1/products/:productId` | Public | Product ID | ProductDetailPage |
| POST | `/api/v1/products` | Seller JWT | Product JSON | SellerProductFormPage |
| PUT | `/api/v1/products/:productId` | Seller JWT (owner) | Product JSON | SellerProductFormPage |
| DELETE | `/api/v1/products/:productId` | Seller JWT (owner) | Product ID | SellerProductsPage |
| POST | `/api/v1/products/:productId/images` | Seller JWT (owner) | Multipart field `images` | SellerProductFormPage |
| DELETE | `/api/v1/products/:productId/images/:imageId` | Seller JWT (owner) | Product and image IDs | SellerProductFormPage |
| GET | `/api/v1/products/:productId/reviews` | Public | `page, limit` | ProductReviews |
| POST | `/api/v1/products/:productId/reviews` | Bearer JWT | `rating, title, comment` | ProductReviews |
| PUT | `/api/v1/products/:productId/reviews/:reviewId` | Bearer JWT (author) | `rating, title, comment` | ProductReviews |
| DELETE | `/api/v1/products/:productId/reviews/:reviewId` | Bearer JWT (author) | Product and review IDs | ProductReviews |

**Product creation payload:**

```json
{
  "title": "Product Name",
  "sku": "PRODUCT-001",
  "description": "Product description",
  "price": 999,
  "currency": "INR",
  "stockQuantity": 10,
  "categoryId": "category-uuid",
  "isActive": true
}
```

### 5. 🛒 Cart Service

**Runtime key:** `services.cart`

**Default URL:** `http://localhost:3005`

**Frontend module:** `src/api/cart.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| GET | `/api/v1/cart` | Bearer JWT or guest identity | None | CartContext |
| POST | `/api/v1/cart/items` | Bearer JWT or guest identity | Product and quantity fields | CartContext |
| PUT | `/api/v1/cart/items/:productId` | Bearer JWT or guest identity | `quantity` | CartPage |
| DELETE | `/api/v1/cart/items/:productId` | Bearer JWT or guest identity | None | CartPage |
| DELETE | `/api/v1/cart` | Bearer JWT or guest identity | None | CartPage |
| POST | `/api/v1/cart/merge` | Bearer JWT | `guestId` | AuthContext |

The reference API contract supports authenticated and guest cart operations through the appropriate identity mechanism.

**Add to Cart payload:**

```json
{
  "productId": "product-uuid",
  "sellerId": "seller-uuid",
  "productTitle": "Product Name",
  "productImage": "https://example.com/product.jpg",
  "unitPrice": 999,
  "quantity": 1,
  "currency": "INR"
}
```

**Guest identity header:**

```http
x-guest-id: <guest-uuid>
```

**Cart merge payload:**

```json
{
  "guestId": "guest-uuid"
}
```

### 6. 🧾 Checkout Service

**Runtime key:** `services.checkout`

**Default URL:** `http://localhost:3006`

**Frontend module:** `src/api/checkout.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| POST | `/api/v1/checkout/start` | Bearer JWT | Empty or optional payload | CheckoutPage |
| POST | `/api/v1/checkout/place-order` | Bearer JWT | Checkout session, shipping address and payment information | CheckoutPage |
| GET | `/api/v1/checkout/orders/:orderId` | Bearer JWT (owner) | None | PaymentPage |

**Place Order payload:**

```json
{
  "checkoutSessionId": "checkout-session-id",
  "shippingAddress": {
    "recipientName": "Customer Name",
    "phone": "9876543210",
    "streetLine1": "Street address",
    "streetLine2": "",
    "city": "City",
    "state": "State",
    "postalCode": "Postal code",
    "country": "India"
  },
  "paymentMethod": "card",
  "simulateStatus": "success"
}
```

Supported payment method values in the current frontend contract:

- `card`
- `upi`
- `netbanking`
- `cod`

`simulateStatus` is used by the current mock payment workflow; it is not a real payment gateway credential or integration.

### 7. 💳 Payment Service

**Runtime key:** `services.payment`

**Default URL:** `http://localhost:3007`

**Frontend module:** `src/api/payment.api.js`

| Method | Endpoint | Authentication | Request Body | Used By |
|---|---|---|---|---|
| POST | `/api/v1/payments` | Bearer JWT | `orderId, amount, currency, paymentMethod, simulateStatus` | PaymentPage |
| GET | `/api/v1/payments/order/:orderId` | Bearer JWT | None | PaymentPage |
| GET | `/api/v1/payments/:paymentId` | Bearer JWT | None | API module |

The current payment workflow uses a mock gateway to simulate successful and failed payment outcomes.

### 8. 📋 Order History Service

**Runtime key:** `services.orderHistory`

**Default URL:** `http://localhost:3008`

**Frontend module:** `src/api/orderHistory.api.js`

| Method | Endpoint | Authentication | Parameters | Used By |
|---|---|---|---|---|
| GET | `/api/v1/order-history/orders` | Bearer JWT | `page, limit, status` | OrderHistoryPage |
| GET | `/api/v1/order-history/orders/:orderId` | Bearer JWT | Order ID | OrderHistoryPage, SellerOrdersPage |
| GET | `/api/v1/order-history/seller/orders` | Seller JWT | `page, limit, status` | SellerDashboardPage, SellerOrdersPage |

Order details can include delivery information, order items, payment information and chronological activity events.

### 9. 🔔 Notification Service

**Service:** Notification Service

**Port:** `3009`

**Frontend Integration:** Not directly called by the browser.

The Notification Service is intentionally excluded from the public frontend `config.json`.

Its responsibilities include:

- OTP email delivery.
- Order confirmation email delivery.
- Notification logging.

It is invoked internally by other backend services using protected service-to-service communication.

---

## 🔗 Cross-Technology Backend API Contracts

The frontend is not coupled to a particular backend language.

A backend built using any of the following technologies can work with this frontend:

| Language | Example Framework |
|---|---|
| Node.js | Express.js |
| Python | FastAPI / Django |
| Java | Spring Boot |
| C# | ASP.NET Core Web API |
| Go | Gin / Fiber |
| PHP | Laravel |
| Rust | Axum / Actix Web |

However, every implementation must follow the same API contracts.

### 1. HTTP & JSON Contracts

The backend must preserve:

- HTTP methods.
- API endpoint paths.
- Request field names.
- Query parameter names.
- JSON success and error envelopes.
- Authentication headers.
- Multipart form field names.
- Pagination metadata.
- Relevant HTTP status codes.

### 2. Important HTTP Status Expectations

| Status | Frontend Behavior |
|---|---|
| `200` | Successful operation |
| `201` | Resource successfully created |
| `400` | Validation or bad request error |
| `401` | Clears the authenticated session when a Bearer JWT was sent |
| `402` | Checkout payment failure; may provide `orderId` for retry |
| `403` | Authorization or role restriction |
| `404` | Resource not found; seller profile 404 is handled as incomplete store setup |
| `409` | Conflict, such as an existing email or SKU |
| `422` | Invalid or expired OTP and other unprocessable requests |
| `503` | Service unavailable / network failure |
| `504` | Request timeout |

Application-level `429` rate limiting is not part of the expected frontend contract. Traffic limiting is intended to be handled at the infrastructure or edge layer.

### 3. Authentication Contract

Authenticated requests use:

```http
Authorization: Bearer <access_token>
```

The frontend expects the token returned by the login API under:

```json
{
  "accessToken": "jwt-token",
  "tokenType": "Bearer"
}
```

The backend must validate the token and enforce the appropriate user or seller permissions.

### 4. Error Contract

The frontend reads structured error information:

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  }
}
```

`httpClient.js` converts failed requests into `ApiError` objects containing:

- `statusCode`
- `code`
- `message`
- `details`

The UI uses `extractErrorMessage()` to display useful error messages.

### 5. Pagination Contract

For paginated endpoints, the frontend expects:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 12,
      "totalItems": 42,
      "totalPages": 4,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### 6. Frontend-Observed Contract vs Backend Implementation

**Technology-independent requirements:**

- API routes and HTTP methods.
- Request and response JSON structures.
- Query parameters.
- Authentication and authorization behavior.
- Multipart field names.
- Standardized category IDs.
- Error codes and pagination structure.

**Implementation-specific details:**

- Database technology.
- ORM or database driver.
- Backend framework.
- Internal folder organization.
- Caching implementation.
- File storage provider.
- Internal service communication mechanism.

These implementation details may change without requiring changes to the frontend, as long as the external API contracts remain compatible.

---

## 🔐 Authentication & Authorization

### Registration Flow

```mermaid
sequenceDiagram
    actor U as Customer / Seller
    participant FE as Frontend
    participant AUTH as Authentication API

    U->>FE: Register
    FE->>AUTH: POST /api/v1/auth/register
    AUTH-->>FE: Registration successful
    U->>FE: Enter 6-digit OTP
    FE->>AUTH: POST /api/v1/auth/verify-otp
    AUTH-->>FE: Email verified
    U->>FE: Login
    FE->>AUTH: POST /api/v1/auth/login
    AUTH-->>FE: Access Token + User
    FE-->>U: Redirect to application
```

### Token Lifecycle

`src/utils/tokenStorage.js` manages client-side authentication storage.

| Storage Key | Purpose |
|---|---|
| `ecommerce_access_token` | JWT access token |
| `ecommerce_auth_user` | Cached authenticated user information |
| `ecommerce_guest_id` | Guest cart identity, where guest cart support is enabled |
| `novamart_theme` | Selected theme |

### Authentication Validation

On application startup:

1. Frontend checks whether an access token exists.
2. Expired tokens are discarded client-side.
3. If a token exists, AuthContext calls `GET /api/v1/auth/me`.
4. The backend validates the session.
5. Invalid or revoked sessions are cleared.
6. Protected routes use the resulting authentication state.

**Important:** Client-side JWT expiry checks are only a convenience. The backend must independently validate token signature, expiry and authorization.

---

## 🛒 Shopping Cart & Guest Behavior

The current API contract supports both authenticated and guest cart identities.

### Public Shopping

Users can:

- Browse the homepage.
- Search products.
- Filter and sort products.
- View product details.
- View product reviews.
- View public seller storefront information.

### Guest Cart

Where guest cart support is enabled:

- The frontend generates a guest UUID.
- Cart requests send the `x-guest-id` header.
- Guest cart items can be added, updated and removed.
- The guest cart can be merged into the authenticated account after login.

### Authenticated Shopping

Authenticated customers can:

- Manage their cart.
- Start checkout.
- Select shipping addresses.
- Place orders.
- View payment information.
- Access order history.
- Manage their profile.

Checkout, payment, profile and order routes require authentication.

---

## ⚙️ Runtime Configuration & Environment Variables

### 1. Runtime Configuration File

**File:** `public/config/config.json`

The frontend uses this file to locate backend services dynamically.

Example:

```json
{
  "appName": "NovaMart",
  "requestTimeoutMs": 10000,
  "services": {
    "auth": "http://localhost:3001",
    "userProfile": "http://localhost:3002",
    "sellerProfile": "http://localhost:3003",
    "product": "http://localhost:3004",
    "cart": "http://localhost:3005",
    "checkout": "http://localhost:3006",
    "payment": "http://localhost:3007",
    "orderHistory": "http://localhost:3008"
  }
}
```

Notification Service is not included because it is an internal-only service and is not called directly by the browser.

### 2. Runtime Configuration Functions

`src/config/loadConfig.js` provides:

| Function | Responsibility |
|---|---|
| `normalizeConfig()` | Validates and normalizes configuration |
| `loadConfig()` | Fetches runtime configuration |
| `getConfig()` | Returns the loaded configuration |
| `getServiceBaseUrl(serviceKey)` | Returns the base URL for a service |
| `resolveAssetUrl(serviceKey, url)` | Resolves relative media URLs against the owning service URL |

The frontend loads configuration before mounting React.

### 3. Changing Backend URLs

Suppose the current Product Service URL is:

```json
"product": "http://localhost:3004"
```

A replacement backend could run at:

```json
"product": "https://api.example.com/products-service"
```

The frontend can use the new URL without changing its React API module, provided the API routes and contracts remain the same.

### 4. Optional Frontend `.env`

Create `.env` in the `frontend-react/` root directory only when you need to override the defaults.

```env
# Optional application display name
VITE_APP_NAME=NovaMart

# Optional runtime configuration path
VITE_RUNTIME_CONFIG_PATH=/config/config.json
```

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_APP_NAME` | No | `NovaMart` | Application name fallback |
| `VITE_RUNTIME_CONFIG_PATH` | No | `/config/config.json` | Runtime config file path |

**Default behavior:**

- If `.env` does not exist, default values are used.
- If `VITE_APP_NAME` is missing, the application uses `NovaMart`.
- If `VITE_RUNTIME_CONFIG_PATH` is missing or empty, the application uses `/config/config.json`.
- If a custom path is configured, the application attempts to load that path.

An incorrect custom path does not automatically fall back to the default path if the request fails.

### 5. Security Rules

Never place these values in frontend `.env` or `config.json`:

- JWT signing secrets.
- Internal API keys.
- Database passwords.
- SMTP credentials.
- AWS secret access keys.
- Private payment credentials.

Frontend configuration is public and can be inspected by anyone using the browser.

---

## 🗄️ Database, Cache & File Upload Expectations

The frontend does not directly connect to PostgreSQL, MongoDB or Redis.

All database and cache operations are performed through backend APIs.

### Database Independence

The backend can use any suitable database technology as long as it provides the expected API responses.

The frontend only consumes HTTP responses; it does not depend on how the backend stores or retrieves data.

### 📸 File Upload Flow

The frontend supports profile photos, seller logos and product images.

| Upload Type | API Endpoint | Multipart Field |
|---|---|---|
| User Avatar | `POST /api/v1/users/profile/photo` | `photo` |
| Seller Logo | `POST /api/v1/sellers/profile/logo` | `logo` |
| Product Images | `POST /api/v1/products/:productId/images` | `images` |

### File Validation

The frontend validates:

- JPEG.
- PNG.
- WEBP.
- Maximum file size of 5 MB per image.

Product image uploads support up to 5 images in the current contract.

### Multipart Request Handling

Use `FormData` for file uploads.

```javascript
const formData = new FormData();

formData.append("photo", file);
```

Do not manually set the `Content-Type` header for browser `FormData` requests. The browser must generate the multipart boundary.

### Image URL Handling

The backend can return either:

- Relative URL: `/uploads/example.jpg`
- Absolute URL: `https://cdn.example.com/example.jpg`

`resolveAssetUrl(serviceKey, url)` resolves relative URLs against the configured service base URL.

`MediaImage.jsx` handles image loading and broken-image fallback states.

**Cross-Origin Requirement:** If media is served from another origin, its hosting server must permit cross-origin image loading. The reference backend uses `Cross-Origin-Resource-Policy: cross-origin` for media responses.

---

## 🔄 Complete Business Workflows

### 🛍️ Customer Workflows

**1. Storefront & Discovery**

- Open `/`.
- Load categories and products.
- Display hero banners and marketplace products.
- Navigate to the product catalog.

**2. Search, Filter & Sort**

- Open `/products`.
- Search products.
- Filter by category, price and stock.
- Sort by supported fields.
- Navigate through paginated results.

**3. Product Details & Reviews**

- Open `/products/:productId`.
- Load product information.
- Load public seller storefront information.
- Display reviews and rating summaries.
- Allow authenticated users to create, edit or delete their own reviews.

**4. Registration & Login**

```text
/register
    ↓
/verify-otp
    ↓
/login
    ↓
Authenticated Application
```

Seller onboarding follows:

```text
/seller/register
    ↓
/verify-otp?role=seller
    ↓
/seller/login
    ↓
Seller Studio
```

**5. Cart to Order**

```text
Cart
  ↓
Checkout
  ↓
Shipping Address
  ↓
Payment Method
  ↓
Place Order
  ↓
Payment Confirmation / Retry
  ↓
Order History
```

**6. Profile & Addresses**

The customer can manage:

- Personal information.
- Preferences.
- Profile photo.
- Saved shipping addresses.
- Default shipping address.

### 🏪 Seller Workflows

**1. Seller Dashboard**

- View dashboard KPIs.
- View seller products.
- Access order information.
- Navigate to store settings.

**2. Store Profile & Bank Settings**

- Update store information.
- Manage business details.
- Upload store logo.
- Manage payout bank details.
- View masked bank account information.

**3. Product Management**

Add Product:

```text
/seller/products/new
```

- Start with a fresh form.
- Select from the standardized 10 categories.
- Enter product information.
- Upload product images.
- Submit the product.

Edit Product:

```text
/seller/products/:productId/edit
```

- Load existing product details.
- Update product information.
- Manage product images.
- Save changes.
- Return to My Products.

**4. Orders & Fulfillment Inspection**

- View seller orders.
- Inspect relevant order items.
- View customer delivery details.
- Inspect payment status and activity timeline.

---

## 🏷️ Standardized Top 10 Categories

The frontend uses a standardized set of 10 product categories.

These categories are shared across:

- Main Navbar.
- Product Catalog filters.
- Product forms in Seller Studio.
- Category-related frontend constants.
- Backend category records through their canonical identifiers.

| # | Category | Slug | Canonical UUID |
|---:|---|---|---|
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

`All Products` (`/products`) is a separate navigation option, not an eleventh category.

---

## 🛠️ Installation & Local Development

### Prerequisites

| Requirement | Version / Details |
|---|---|
| Node.js | `>= 20` |
| npm | Compatible with installed Node.js |
| Backend APIs | Accessible at configured service URLs |

Node.js is required here for the frontend development tooling (npm and Vite), not because the frontend requires a Node.js backend.

### Step 1: Navigate to Frontend

```bash
cd frontend-react
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Runtime URLs

Open:

```text
public/config/config.json
```

Set the service URLs for the backend environment you want to use.

### Step 4: Start Development Server

```bash
npm run dev
```

### Step 5: Open Application

```text
http://localhost:5173
```

### Useful npm Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build locally |

---

## 📦 Production Build & Deployment

### Step 1: Generate Production Build

```bash
npm run build
```

Vite generates the production application inside:

```text
dist/
```

### Step 2: Understand Public Asset Copying

Vite copies files from `public/` into `dist/`.

For example:

```text
public/
  ├── config/
  │   └── config.json
  └── images/
      └── hero-fashion.jpg
```

Becomes:

```text
dist/
  ├── config/
  │   └── config.json
  └── images/
      └── hero-fashion.jpg
```

### Step 3: Configure Production URLs

Update:

```text
dist/config/config.json
```

with the production backend service URLs.

This can also be generated during CI/CD before uploading the build.

### Step 4: Deploy Static Files

The contents of `dist/` can be hosted using:

- AWS S3 Static Website Hosting with an appropriate CDN.
- Cloudflare Pages.
- Netlify.
- Other compatible static hosting platforms.

The frontend does not require a dedicated application server to render the production build.

### Step 5: Configure SPA Fallback

Since React Router handles frontend routes, the hosting platform must redirect application routes to `index.html` when no matching static file exists.

For Nginx, an example is:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Production Deployment Architecture

```mermaid
flowchart TD
    A["Source Repository"] --> B["Frontend Build"]
    B --> C["Generate / Update Runtime config.json"]
    C --> D["Production dist/"]
    D --> E["Static Hosting / S3"]
    E --> F["Browser"]
    F --> G["Runtime config.json"]
    G --> H["Configured Backend APIs"]
```

**Important:** The runtime configuration is public. It should contain only application metadata and public API base URLs.

---

## 🧪 Troubleshooting

| Issue | Possible Cause | Resolution |
|---|---|---|
| Unable to reach a service (`503`) | Backend unavailable or incorrect URL | Verify the configured service URL and health endpoint |
| Immediate login redirect (`401`) | Expired or revoked JWT | Sign in again |
| Invalid config on startup | Missing or invalid configuration | Verify `config.json` and all required service URLs |
| Uploaded images show broken icons | Incorrect media URL or cross-origin restrictions | Verify image URL and media hosting configuration |
| CORS errors | Backend does not allow frontend origin | Configure the backend to allow the frontend origin |
| API timeout (`504`) | Service response exceeds configured timeout | Check service availability and request processing |
| Category not found | Category identifier mismatch | Verify canonical category IDs across frontend and backend |
| Direct route returns 404 after deployment | SPA fallback not configured | Configure fallback to `index.html` |
| Custom config path fails | Incorrect `VITE_RUNTIME_CONFIG_PATH` | Verify the configured path exists and is accessible |

---

## 🔁 Technology Migration & Frontend Cloning Guide

One of NovaMart's main architectural goals is to keep the frontend independent of backend programming languages.

The same API contracts can be implemented using multiple backend technologies.

### 1. Supported Backend Implementations

| Programming Language | Possible Backend Framework |
|---|---|
| Node.js | Express.js |
| Python | FastAPI / Django |
| Java | Spring Boot |
| C# / .NET | ASP.NET Core Web API |
| Go | Gin / Fiber |
| PHP | Laravel |
| Rust | Axum / Actix Web |

These are possible implementation choices, not dependencies of the React frontend.

### 2. What Must Remain the Same?

Every backend implementation must maintain:

1. The same runtime service configuration keys.
2. The same API endpoint paths.
3. The same HTTP methods.
4. The same request field names.
5. The same response JSON structure.
6. The same pagination format.
7. The same authentication and authorization behavior.
8. The same error codes and relevant HTTP status codes.
9. The same multipart upload field names.
10. The same standardized category identifiers.

### 3. What Can Change?

The following implementation details can be different:

- Programming language.
- Backend framework.
- Project folder structure.
- Database technology.
- ORM or database driver.
- Caching implementation.
- File storage provider.
- Internal service communication.
- Deployment infrastructure.

### 4. Example: Switching Backend Technology

Suppose the current Product Service is available at:

```json
{
  "product": "http://localhost:3004"
}
```

A replacement implementation could run at:

```json
{
  "product": "https://api.example.com/product"
}
```

If it implements the same API contracts, the frontend can continue using the existing:

```text
src/api/product.api.js
```

No backend-language-specific changes are required in React components.

### 5. Creating Another Frontend Implementation

The same backend APIs can also support other frontend applications, such as:

- Angular.
- Vue.
- Svelte.
- Next.js.
- Other compatible web or mobile clients.

Each frontend may use its own UI framework and state-management approach while following the same API contracts.

---

## 📌 Final Architecture Principles

- **Backend-Language-Agnostic:** No dependency on a particular backend language.
- **Contract-Driven Integration:** Standardized REST API contracts across implementations.
- **Runtime Configuration:** Backend URLs can change without recompiling the frontend.
- **Centralized API Layer:** API communication is separated from UI components.
- **Reusable Components:** Shared components, hooks and contexts reduce duplication.
- **Independent Deployment:** Frontend and backend can be deployed separately.
- **Static Production Hosting:** Production frontend is deployable as static files.
- **Secure Configuration:** No private backend credentials are exposed in browser-side configuration.

---

**Frontend Technology:** React 18 + Vite 6 + Tailwind CSS v4

**Application Type:** Single Page Application (SPA)

**Architecture:** Backend-Language-Agnostic

**Production Directory:** `dist/`

**Runtime Configuration:** `public/config/config.json`

---

© 2026 NovaMart — E-Commerce Microservices Platform.

[Powered by AlokSDE](https://aloksde.com)
