// src/pages/gamification/AchievementsPage.tsx
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { TrophyIcon, PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Button, Input, Modal, ConfirmDialog, Spinner, EmptyState, ErrorState } from '@/components/common';
import { AchievementRepository } from '@/repositories/GamificationRepository';
import type { Achievement } from '@/models/Gamification';

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', icon: '', criteria: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const repo = new AchievementRepository();

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await repo.getAll();
        setAchievements(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải dữ liệu'));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    if (!formData.name) {
      toast.error('Vui lòng nhập tên thành tích');
      return;
    }
    setSubmitting(true);
    try {
      if (editingAchievement) {
        await repo.update(editingAchievement.id, formData);
        setAchievements(prev => prev.map(a => a.id === editingAchievement.id ? { ...a, ...formData } : a));
        toast.success('Cập nhật thành công');
      } else {
        const newAchievement = await repo.add(formData);
        setAchievements(prev => [...prev, newAchievement]);
        toast.success('Thêm thành tích mới');
      }
      setIsModalOpen(false);
      setEditingAchievement(null);
      setFormData({ name: '', description: '', icon: '', criteria: '' });
    } catch (err) {
      toast.error('Lỗi lưu dữ liệu');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await repo.delete(deleteId);
      setAchievements(prev => prev.filter(a => a.id !== deleteId));
      toast.success('Đã xóa thành tích');
    } catch (err) {
      toast.error('Lỗi xóa');
    } finally {
      setDeleteId(null);
    }
  };

  const openEdit = (achievement: Achievement) => {
    setEditingAchievement(achievement);
    setFormData({
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon,
      criteria: achievement.criteria,
    });
    setIsModalOpen(true);
  };

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Thành tích</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-1" /> Thêm thành tích
        </Button>
      </div>

      {achievements.length === 0 ? (
        <EmptyState title="Chưa có thành tích" description="Tạo thành tích để khích lệ người dùng" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map(ach => (
            <div key={ach.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{ach.icon || '🏆'}</div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{ach.name}</h3>
                    <p className="text-sm text-gray-500">{ach.description}</p>
                    <p className="text-xs text-gray-400 mt-1">Điều kiện: {ach.criteria}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(ach)} className="text-gray-400 hover:text-indigo-600">
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(ach.id)} className="text-gray-400 hover:text-red-600">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingAchievement ? 'Sửa thành tích' : 'Thêm thành tích'}>
        <div className="space-y-4">
          <Input label="Tên thành tích" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
          <Input label="Mô tả" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
          <Input label="Icon (emoji hoặc URL)" value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} placeholder="🏆, 🎓, 🚀" />
          <Input label="Tiêu chí đạt được" value={formData.criteria} onChange={e => setFormData({ ...formData, criteria: e.target.value })} placeholder="Ví dụ: Hoàn thành 10 khóa học" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button onClick={handleSave} isLoading={submitting}>{editingAchievement ? 'Cập nhật' : 'Thêm'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} title="Xóa thành tích" message="Thành tích sẽ bị xóa vĩnh viễn?" confirmLabel="Xóa" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} variant="danger" />
    </div>
  );
}