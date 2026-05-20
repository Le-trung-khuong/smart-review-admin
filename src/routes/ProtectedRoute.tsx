import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { Spinner } from '@/components/common/Spinner';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center p-8"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

export default ProtectedRoute;