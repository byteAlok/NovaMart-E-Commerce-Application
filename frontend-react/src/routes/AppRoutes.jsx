import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { UserLayout } from '../components/layout/UserLayout.jsx';
import { SellerLayout } from '../components/layout/SellerLayout.jsx';
import { BRAND_INFO } from '../utils/constants.js';

import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { RegisterPage } from '../pages/auth/RegisterPage.jsx';
import { SellerLoginPage } from '../pages/auth/SellerLoginPage.jsx';
import { SellerRegisterPage } from '../pages/auth/SellerRegisterPage.jsx';
import { VerifyOtpPage } from '../pages/auth/VerifyOtpPage.jsx';

import { HomePage } from '../pages/user/HomePage.jsx';
import { ProductListPage } from '../pages/user/ProductListPage.jsx';
import { ProductDetailPage } from '../pages/user/ProductDetailPage.jsx';
import { CartPage } from '../pages/user/CartPage.jsx';
import { CheckoutPage } from '../pages/user/CheckoutPage.jsx';
import { PaymentPage } from '../pages/user/PaymentPage.jsx';
import { OrderHistoryPage } from '../pages/user/OrderHistoryPage.jsx';
import { UserProfilePage } from '../pages/user/UserProfilePage.jsx';

import { SellerDashboardPage } from '../pages/seller/SellerDashboardPage.jsx';
import { SellerProductsPage } from '../pages/seller/SellerProductsPage.jsx';
import { SellerProductFormPage } from '../pages/seller/SellerProductFormPage.jsx';
import { SellerOrdersPage } from '../pages/seller/SellerOrdersPage.jsx';
import { SellerProfilePage } from '../pages/seller/SellerProfilePage.jsx';

import { NotFoundPage } from '../pages/common/NotFoundPage.jsx';
import { UnauthorizedPage } from '../pages/common/UnauthorizedPage.jsx';

const PAGE_TITLES = [
  { prefix: '/products/', title: 'Product Details' },
  { prefix: '/products', title: 'Marketplace Catalog' },
  { prefix: '/cart', title: 'Shopping Cart' },
  { prefix: '/checkout', title: 'Checkout' },
  { prefix: '/payment/', title: 'Payment' },
  { prefix: '/orders', title: 'My Orders' },
  { prefix: '/profile', title: 'My Profile' },
  { prefix: '/login', title: 'Customer Login' },
  { prefix: '/register', title: 'Create Account' },
  { prefix: '/seller/login', title: 'Seller Studio Login' },
  { prefix: '/seller/register', title: 'Seller Registration' },
  { prefix: '/verify-otp', title: 'Verify Email OTP' },
  { prefix: '/seller/dashboard', title: 'Seller Dashboard' },
  { prefix: '/seller/products', title: 'Seller Products' },
  { prefix: '/seller/orders', title: 'Seller Orders' },
  { prefix: '/seller/profile', title: 'Store Profile & Settings' },
  { prefix: '/unauthorized', title: 'Access Denied' },
];

function SellerProductNewRoute() {
  const { key } = useLocation();
  return <SellerProductFormPage key={`new-${key}`} />;
}

function SellerProductEditRoute() {
  const { productId } = useParams();
  return <SellerProductFormPage key={`edit-${productId || ''}`} />;
}

export function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === '/') {
      document.title = BRAND_INFO.platformTitle;
      return;
    }
    const matched = PAGE_TITLES.find((entry) => pathname.startsWith(entry.prefix));
    document.title = matched
      ? `${matched.title} | ${BRAND_INFO.appName}`
      : BRAND_INFO.platformTitle;
  }, [pathname]);

  return (
    <Routes>
      {/* Public & User Storefront Layout */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/seller/login" element={<SellerLoginPage />} />
        <Route path="/seller/register" element={<SellerRegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Authenticated Buyer / User Routes */}
        <Route element={<ProtectedRoute allowedRoles={['user', 'seller']} />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment/:orderId" element={<PaymentPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/profile" element={<UserProfilePage />} />
        </Route>
      </Route>

      {/* Dedicated Seller Studio Layout (Seller Role Only) */}
      <Route element={<ProtectedRoute allowedRoles={['seller']} redirectTo="/seller/login" />}>
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<Navigate to="/seller/dashboard" replace />} />
          <Route path="dashboard" element={<SellerDashboardPage />} />
          <Route path="products" element={<SellerProductsPage />} />
          <Route path="products/new" element={<SellerProductNewRoute />} />
          <Route path="products/:productId/edit" element={<SellerProductEditRoute />} />
          <Route path="orders" element={<SellerOrdersPage />} />
          <Route path="profile" element={<SellerProfilePage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route element={<UserLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
