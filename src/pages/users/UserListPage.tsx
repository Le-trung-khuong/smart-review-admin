// src/pages/users/UserListPage.tsx
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { NoSymbolIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { Button, Input, ConfirmDialog, Spinner, EmptyState, ErrorState } from '@/components/common';
import { UserRepository } from '@/repositories/UserRepository';
import type { User } from '@/models/User';

export default function UserListPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogAction, setDialogAction] = useState<'ban' | 'unban' | 'delete' | 'role' | null>(null);
  const [newRole, setNewRole] = useState<User['role']>('user');

  const userRepo = new UserRepository();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const allUsers = await userRepo.getAll();
        // Sắp xếp theo createdAt giảm dần (mới nhất lên đầu)
        const sorted = [...allUsers].sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
        setUsers(sorted);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải dữ liệu'));
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.displayName && user.displayName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBanToggle = async () => {
    if (!selectedUser) return;
    try {
      const newBanStatus = !selectedUser.isBanned;
      await userRepo.update(selectedUser.id, { isBanned: newBanStatus });
      setUsers(prev =>
        prev.map(u => u.id === selectedUser.id ? { ...u, isBanned: newBanStatus } : u)
      );
      toast.success(newBanStatus ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản');
    } catch (err) {
      toast.error('Có lỗi xảy ra');
    } finally {
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      await userRepo.delete(selectedUser.id);
      setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
      toast.success('Đã xóa người dùng');
    } catch (err) {
      toast.error('Không thể xóa người dùng');
    } finally {
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser) return;
    try {
      await userRepo.update(selectedUser.id, { role: newRole });
      setUsers(prev =>
        prev.map(u => u.id === selectedUser.id ? { ...u, role: newRole } : u)
      );
      toast.success(`Đã cập nhật quyền thành ${newRole}`);
    } catch (err) {
      toast.error('Lỗi cập nhật quyền');
    } finally {
      setDialogAction(null);
      setSelectedUser(null);
    }
  };

  const openDialog = (user: User, action: 'ban' | 'unban' | 'delete' | 'role') => {
    setSelectedUser(user);
    setDialogAction(action);
    if (action === 'role') {
      setNewRole(user.role);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  // Helper for role badge styling
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">Admin</span>;
      case 'moderator':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300">Moderator</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">User</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Quản lý người dùng</h1>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="search"
          placeholder="Tìm kiếm theo tên, email, quyền..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <EmptyState
          title="Không tìm thấy người dùng"
          description={searchTerm ? "Thử tìm kiếm khác" : "Chưa có người dùng nào"}
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Người dùng</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quyền</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày tạo</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full" />
                        ) : (
                          <UserCircleIcon className="w-8 h-8 text-gray-400" />
                        )}
                        <span className="font-medium text-gray-900 dark:text-white">
                          {user.displayName || user.email.split('@')[0]}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{user.email}</td>
                    <td className="px-4 py-3">{getRoleBadge(user.role)}</td>
                    <td className="px-4 py-3">
                      {user.isBanned ? (
  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">
    <NoSymbolIcon className="w-3 h-3" /> Đã khóa
  </span>
) : (
  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
    <CheckCircleIcon className="w-3 h-3" /> Hoạt động
  </span>
)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {user.createdAt?.toDate?.().toLocaleDateString('vi-VN') || '---'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {/* Role dropdown */}
                        <select
                          value={user.role}
                          onChange={(e) => {
                            setSelectedUser(user);
                            setNewRole(e.target.value as User['role']);
                            setDialogAction('role');
                          }}
                          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-800"
                          disabled={user.role === 'admin' && user.id === 'currentAdminId'} // tự bảo vệ
                        >
                          <option value="user">User</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                        </select>
                        {/* Ban/Unban button */}
                        <Button
                          variant={user.isBanned ? 'outline' : 'danger'}
                          size="sm"
                          onClick={() => openDialog(user, user.isBanned ? 'unban' : 'ban')}
                        >
                          {user.isBanned ? 'Mở khóa' : 'Khóa'}
                        </Button>
                        {/* Delete button */}
                        <Button variant="ghost" size="sm" onClick={() => openDialog(user, 'delete')} className="text-red-600">
                          Xóa
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Dialog for Ban/Unban */}
      {dialogAction === 'ban' && selectedUser && (
        <ConfirmDialog
          isOpen={true}
          title="Khóa tài khoản"
          message={`Bạn có chắc chắn muốn khóa tài khoản của ${selectedUser.email}? Người dùng sẽ không thể đăng nhập.`}
          confirmLabel="Khóa"
          cancelLabel="Hủy"
          onConfirm={handleBanToggle}
          onCancel={() => setDialogAction(null)}
          variant="danger"
        />
      )}
      {dialogAction === 'unban' && selectedUser && (
        <ConfirmDialog
          isOpen={true}
          title="Mở khóa tài khoản"
          message={`Mở khóa cho ${selectedUser.email}? Người dùng sẽ có thể đăng nhập lại.`}
          confirmLabel="Mở khóa"
          cancelLabel="Hủy"
          onConfirm={handleBanToggle}
          onCancel={() => setDialogAction(null)}
          variant="warning"
        />
      )}
      {/* Delete Dialog */}
      {dialogAction === 'delete' && selectedUser && (
        <ConfirmDialog
          isOpen={true}
          title="Xóa người dùng"
          message={`Xóa vĩnh viễn người dùng ${selectedUser.email}? Hành động này không thể hoàn tác.`}
          confirmLabel="Xóa"
          cancelLabel="Hủy"
          onConfirm={handleDeleteUser}
          onCancel={() => setDialogAction(null)}
          variant="danger"
        />
      )}
      {/* Role Change Dialog */}
      {dialogAction === 'role' && selectedUser && (
        <ConfirmDialog
          isOpen={true}
          title="Thay đổi quyền"
          message={`Chuyển quyền của ${selectedUser.email} từ ${selectedUser.role} thành ${newRole}?`}
          confirmLabel="Xác nhận"
          cancelLabel="Hủy"
          onConfirm={handleRoleChange}
          onCancel={() => setDialogAction(null)}
        />
      )}
    </div>
  );
}