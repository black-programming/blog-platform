import { Navigate } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function AdminRoute({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen label="Checking permissions..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (user?.role !== 'ADMIN') {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
}
