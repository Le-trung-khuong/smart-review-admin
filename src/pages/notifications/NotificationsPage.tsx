// src/pages/notifications/NotificationsPage.tsx
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { BellIcon, PlusIcon, TrashIcon, CheckCircleIcon, UserIcon, UsersIcon } from '@heroicons/react/24/outline';
import { Button, Input, ConfirmDialog, Spinner, EmptyState, ErrorState, Modal } from '@/components/common';
import { NotificationRepository } from '@/repositories/NotificationRepository';
import { UserRepository } from '@/repositories/UserRepository';
import { useAuth } from '@/contexts/useAuth';
import type { Notification } from '@/models/Notification';
import type { User } from '@/models/User';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    userId: 'all', // 'all' or specific user id
    data: '{}', // JSON string
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const notificationRepo = new NotificationRepository();
  const userRepo = new UserRepository();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [notifs, allUsers] = await Promise.all([
          notificationRepo.getAllNotifications(),
          userRepo.getAll(),
        ]);
        setNotifications(notifs);
        setUsers(allUsers);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải dữ liệu'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationRepo.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      toast.success('Đã đánh dấu đã đọc');
    } catch (err) {
      toast.error('Lỗi cập nhật');
    }
  };

  const handleMarkAllRead = async () => {
    if (!user?.uid) return;
    try {
      await notificationRepo.markAllAsRead(user.uid);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch (err) {
      toast.error('Lỗi');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await notificationRepo.delete(deleteId);
      setNotifications(prev => prev.filter(n => n.id !== deleteId));
      toast.success('Đã xóa thông báo');
    } catch (err) {
      toast.error('Lỗi xóa');
    } finally {
      setDeleteId(null);
    }
  };

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      let dataObj = {};
      try {
        dataObj = JSON.parse(formData.data);
      } catch (e) {
        // ignore
      }
      const newNotif = {
        userId: formData.userId,
        title: formData.title,
        body: formData.body,
        data: dataObj,
        read: false,
      };
      await notificationRepo.add(newNotif);
      toast.success('Đã gửi thông báo');
      setIsCreateModalOpen(false);
      // Refresh list
      const updated = await notificationRepo.getAllNotifications();
      setNotifications(updated);
      setFormData({ title: '', body: '', userId: 'all', data: '{}' });
    } catch (err: any) {
      toast.error(err.message || 'Lỗi tạo thông báo');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <BellIcon className="w-6 h-6 text-indigo-600" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            Thông báo
          </h1>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              {unreadCount} chưa đọc
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllRead}>
              <CheckCircleIcon className="w-4 h-4 mr-1" />
              Đánh dấu tất cả
            </Button>
          )}
          <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
            <PlusIcon className="w-4 h-4 mr-1" />
            Tạo thông báo
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <EmptyState
          title="Chưa có thông báo"
          description="Hãy tạo thông báo đầu tiên để gửi đến người dùng"
          action={{ label: 'Tạo thông báo', onClick: () => setIsCreateModalOpen(true) }}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 transition ${
                !notif.read ? 'border-l-4 border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10' : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{notif.title}</h3>
                    {!notif.read && (
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Mới</span>
                    )}
                    <span className="text-xs text-gray-500">
                      {notif.userId === 'all' ? (
                        <span className="inline-flex items-center gap-1"><UsersIcon className="w-3 h-3" /> Gửi tất cả</span>
                      ) : (
                        <span className="inline-flex items-center gap-1"><UserIcon className="w-3 h-3" /> Cá nhân</span>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{notif.body}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {notif.createdAt?.toDate?.().toLocaleString('vi-VN') || ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!notif.read && (
                    <Button variant="outline" size="sm" onClick={() => handleMarkAsRead(notif.id)}>
                      Đã đọc
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setDeleteId(notif.id)} className="text-red-600">
                    <TrashIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Notification Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Tạo thông báo mới"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gửi đến</label>
            <select
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
            >
              <option value="all">Tất cả người dùng</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.email} {u.displayName ? `(${u.displayName})` : ''}</option>
              ))}
            </select>
          </div>
          <Input
            label="Tiêu đề"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Nhập tiêu đề thông báo"
          />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nội dung</label>
            <textarea
              rows={4}
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
              placeholder="Nội dung thông báo..."
            />
          </div>
          <Input
            label="Dữ liệu bổ sung (JSON, tùy chọn)"
            value={formData.data}
            onChange={(e) => setFormData({ ...formData, data: e.target.value })}
            placeholder='{"screen": "home", "id": "123"}'
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>Hủy</Button>
            <Button variant="primary" onClick={handleCreate} isLoading={submitting}>Gửi</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Xóa thông báo"
        message="Bạn có chắc muốn xóa thông báo này?"
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        variant="danger"
      />
    </div>
  );
}