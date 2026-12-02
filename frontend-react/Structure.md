# 📁 Frontend Folder & File Structure (`frontend-react`)

Current directory layout and file responsibilities for the **NovaMart** React + Vite + Tailwind CSS v4 frontend.

```text
frontend-react/
│
├── public/
│   ├── config/
│   │   └── config.json                 # Runtime configuration: application name, request timeout & 8 backend microservice base URLs
│   │
│   ├── images/                         # Static storefront, promotional banners & product images
│   │   ├── hero-electronics.jpg        # Electronics promotional hero banner
│   │   ├── hero-fashion.jpg            # Fashion promotional hero banner
│   │   ├── hero-home.jpg               # Home & Kitchen promotional hero banner
│   │   ├── prod-espresso.jpg           # Espresso machine product image
│   │   ├── prod-headphones.jpg         # Headphones product image
│   │   ├── prod-jacket.jpg             # Jacket product image
│   │   ├── prod-keyboard.jpg           # Keyboard product image
│   │   ├── prod-lamp.jpg               # Lamp product image
│   │   ├── prod-laptop.jpg             # Laptop product image
│   │   ├── prod-sneakers.jpg           # Sneakers product image
│   │   └── prod-watch.jpg              # Watch product image
│   │
│   └── favicon.svg                     # NovaMart browser tab icon
│
├── src/
│   │
│   ├── api/                            # API integration layer containing the HTTP client & 8 microservice API modules
│   │   ├── auth.api.js                 # Auth Service (:3001) API requests
│   │   ├── cart.api.js                 # Cart Service (:3005) API requests
│   │   ├── checkout.api.js             # Checkout Service (:3006) API requests
│   │   ├── httpClient.js               # Shared native fetch wrapper, JWT / guest headers, request timeout & API error handling
│   │   ├── orderHistory.api.js         # Order History Service (:3008) API requests
│   │   ├── payment.api.js              # Payment Service (:3007) API requests
│   │   ├── product.api.js              # Product Service (:3004) API requests
│   │   ├── sellerProfile.api.js        # Seller Profile Service (:3003) API requests
│   │   └── userProfile.api.js          # User Profile Service (:3002) API requests
│   │
│   ├── components/
│   │   │
│   │   ├── common/                     # Reusable UI components shared across application pages
│   │   │   ├── Alert.jsx               # Dismissible information, success, warning & error notifications
│   │   │   ├── BrandAttribution.jsx    # Footer copyright & "Powered by AlokSDE" attribution link
│   │   │   ├── CategorySelect.jsx      # Searchable flat dropdown for the standard Top 10 product categories
│   │   │   ├── EmptyState.jsx          # Reusable empty-list and empty-cart placeholder with call-to-action
│   │   │   ├── Loader.jsx              # Inline and full-page loading indicators
│   │   │   ├── MediaImage.jsx          # Image wrapper with loading skeleton & broken-image fallback
│   │   │   ├── OrderDetailsPanel.jsx   # Shared customer/seller order summary, address, items & activity timeline
│   │   │   ├── Pagination.jsx          # Reusable page navigation controls
│   │   │   ├── StatusBadge.jsx         # Color-coded order and payment status indicators
│   │   │   └── ThemeToggle.jsx         # Dark / Light theme toggle button
│   │   │
│   │   ├── layout/                     # Application-level page layouts
│   │   │   ├── SellerLayout.jsx        # Seller Studio sidebar, header, theme toggle & seller layout shell
│   │   │   └── UserLayout.jsx          # Storefront header, search, category navigation, user menu & footer
│   │   │
│   │   └── product/                    # Reusable product-related UI components
│   │       ├── ProductCard.jsx         # Product card with image, rating, stock status & Add to Cart action
│   │       └── ProductReviews.jsx      # Product review summary, pagination & review management interface
│   │
│   ├── config/
│   │   └── loadConfig.js               # Fetches runtime config.json before React renders, validates configuration & resolves service asset URLs
│   │
│   ├── context/                        # Global application state using React Context API
│   │   ├── AuthContext.jsx             # Authentication state, JWT session, login, registration, OTP verification & logout
│   │   ├── CartContext.jsx             # Shared shopping cart state for authenticated customers and guest sessions
│   │   └── ThemeContext.jsx            # Dark / Light theme state, HTML dark class & localStorage persistence
│   │
│   ├── hooks/                          # Reusable custom React hooks
│   │   ├── useAsync.js                 # Generic asynchronous state management (loading, error & execute)
│   │   ├── useAuth.js                  # Accessor hook for AuthContext
│   │   ├── useCart.js                  # Accessor hook for CartContext
│   │   └── useTheme.js                 # Accessor hook for ThemeContext
│   │
│   ├── pages/                          # Application pages grouped by functionality and user role
│   │   │
│   │   ├── auth/                       # Customer and seller authentication pages
│   │   │   ├── LoginPage.jsx           # Customer sign-in
│   │   │   ├── RegisterPage.jsx        # Customer registration
│   │   │   ├── SellerLoginPage.jsx     # Seller Studio sign-in
│   │   │   ├── SellerRegisterPage.jsx  # Seller registration
│   │   │   └── VerifyOtpPage.jsx       # 6-digit OTP verification
│   │   │
│   │   ├── common/                     # Common application-level pages
│   │   │   ├── NotFoundPage.jsx        # 404 page for unavailable routes
│   │   │   └── UnauthorizedPage.jsx   # 403 page for unauthorized role access
│   │   │
│   │   ├── seller/                     # Seller Studio pages
│   │   │   ├── SellerDashboardPage.jsx # Seller dashboard, store information & activity overview
│   │   │   ├── SellerOrdersPage.jsx    # Seller order listing and status management
│   │   │   ├── SellerProductFormPage.jsx # Add/Edit product form, category selection & product image uploads
│   │   │   ├── SellerProductsPage.jsx  # Seller product listing, deletion & product navigation
│   │   │   └── SellerProfilePage.jsx   # Store information, logo upload, payout bank details & store policies
│   │   │
│   │   └── user/                       # Customer storefront and shopping pages
│   │       ├── CartPage.jsx            # Shopping cart management, quantity updates & subtotal
│   │       ├── CheckoutPage.jsx        # Checkout initialization, address selection & order placement
│   │       ├── HomePage.jsx            # Storefront homepage, hero banners, promotional content & product showcases
│   │       ├── OrderHistoryPage.jsx    # Customer order listing, status filtering & order details
│   │       ├── PaymentPage.jsx         # Order confirmation, payment status & transaction details
│   │       ├── ProductDetailPage.jsx   # Product details, image gallery, stock status & Add to Cart
│   │       ├── ProductListPage.jsx     # Product catalog, search, category/price/stock filters, sorting & pagination
│   │       └── UserProfilePage.jsx     # Customer profile, photo upload, preferences & shipping address management
│   │
│   ├── routes/                         # Application routing and route protection
│   │   ├── AppRoutes.jsx               # Application route definitions for public, customer & seller pages
│   │   └── ProtectedRoute.jsx          # Authentication session checks and role-based route protection
│   │
│   ├── utils/                          # Shared utility functions and application constants
│   │   ├── constants.js                # BRAND_INFO, TOP_CATEGORIES, category normalization & status/sort mappings
│   │   ├── formatters.js               # Currency/date formatting & API error message extraction
│   │   ├── tokenStorage.js             # JWT, user & guest ID storage and JWT expiration decoding
│   │   └── validators.js               # Email, password, OTP & image file validation
│   │
│   ├── App.css                         # Tailwind CSS v4 import and global application styling
│   ├── App.jsx                         # Root application component and global provider composition
│   └── main.jsx                        # Application entry point: loads runtime configuration before React mounts
│
├── index.html                          # HTML entry point and initial document metadata
├── package-lock.json                   # Exact dependency versions and dependency tree lock file
├── package.json                        # Project scripts and dependencies (React, Vite, React Router, Tailwind CSS & Lucide)
├── README.md                           # Project overview, architecture, API contracts, workflows & setup documentation
├── Structure.md                        # Frontend directory structure and file responsibilities
└── vite.config.js                      # Vite configuration with React and Tailwind CSS v4 plugins
```

## 📝 Build Output Note

- `dist/` is generated automatically when `npm run build` executes.
- It contains compiled JavaScript/CSS assets, `index.html`, `config/config.json`, images and other public assets.
- It is not maintained as source code and should not be included in the permanent source directory structure.
- During CI/CD deployment, the generated `dist/` directory is uploaded to the Amazon S3 bucket.

## ⚙️ Runtime Configuration

- `public/config/config.json` contains the frontend's runtime configuration and backend service URLs.
- `src/config/loadConfig.js` fetches and validates this file before React renders.
- Production deployment can replace the runtime configuration during CI/CD without modifying the original GitHub repository file or rebuilding frontend source code for a configuration-only change.
