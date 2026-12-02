import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Loader } from '../components/common/Loader.jsx';

export function ProtectedRoute({ allowedRoles, redirectTo }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullPage message="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    const loginPath =
      redirectTo || (allowedRoles?.includes('seller') && allowedRoles.length === 1 ? '/seller/login' : '/login');
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
