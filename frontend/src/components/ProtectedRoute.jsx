import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './States';

// role: 'host' | 'guest' | undefined (any logged-in user)
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search, message: 'Log in to continue' }}
      />
    );
  }
  if (role && user.userType !== role) {
    return <Navigate to={user.userType === 'host' ? '/host/homes' : '/'} replace />;
  }
  return <Outlet />;
}
