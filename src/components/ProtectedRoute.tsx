import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getSession, DemoRole } from '../lib/demoAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  role?: DemoRole;
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && session.role !== role) {
    return <Navigate to={session.role === 'admin' ? '/admin' : '/employee'} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
