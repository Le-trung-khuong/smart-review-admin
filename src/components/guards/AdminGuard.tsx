import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { Spinner } from '@/components/common/Spinner';

const AdminGuard = () => {
  const { user, role, loading } = useAuth();

  if (loading) return <div className="flex justify-center p-8"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  
  // 🔓 TẠM THỜI BỎ QUA: Comment dòng dưới để vào làm giao diện trước
  // if (role !== 'admin') return <div className="p-8 text-center text-red-500">Bạn không có quyền truy cập.</div>;

  return <Outlet />;
};

export default AdminGuard;