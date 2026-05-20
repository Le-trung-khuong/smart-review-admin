// src/pages/settings/SettingsPage.tsx
import { useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import toast from 'react-hot-toast';
import { Button, Input } from '@/components/common';
import { UserCircleIcon, KeyIcon, SunIcon, MoonIcon, BellIcon } from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'appearance' | 'notifications'>('profile');

  const handleUpdateProfile = async () => {
    if (!user) return;
    setUpdatingProfile(true);
    try {
      await updateProfile(user, { displayName, photoURL });
      toast.success('Cập nhật hồ sơ thành công');
      // Reload để cập nhật context
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || 'Lỗi cập nhật');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user || !user.email) return;
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu mới không khớp');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    setUpdatingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success('Đổi mật khẩu thành công');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      if (err.code === 'auth/wrong-password') {
        toast.error('Mật khẩu hiện tại không đúng');
      } else {
        toast.error(err.message || 'Lỗi đổi mật khẩu');
      }
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (!user) return <div className="text-center py-12">Vui lòng đăng nhập</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Cài đặt</h1>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2 px-1 text-sm font-medium transition ${
              activeTab === 'profile' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <UserCircleIcon className="w-4 h-4 inline mr-1" /> Hồ sơ
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`pb-2 px-1 text-sm font-medium transition ${
              activeTab === 'password' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <KeyIcon className="w-4 h-4 inline mr-1" /> Mật khẩu
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`pb-2 px-1 text-sm font-medium transition ${
              activeTab === 'appearance' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {theme === 'dark' ? <MoonIcon className="w-4 h-4 inline mr-1" /> : <SunIcon className="w-4 h-4 inline mr-1" />}
            Giao diện
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`pb-2 px-1 text-sm font-medium transition ${
              activeTab === 'notifications' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BellIcon className="w-4 h-4 inline mr-1" /> Thông báo
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Thông tin cá nhân</h2>
            <div className="space-y-3">
              <Input label="Email" value={user.email || ''} disabled className="bg-gray-100 dark:bg-gray-700" />
              <Input label="Tên hiển thị" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên của bạn" />
              <Input label="URL ảnh đại diện" value={photoURL} onChange={(e) => setPhotoURL(e.target.value)} placeholder="https://example.com/avatar.jpg" />
              <Button onClick={handleUpdateProfile} isLoading={updatingProfile}>Cập nhật hồ sơ</Button>
            </div>
          </div>
        )}

        {activeTab === 'password' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Đổi mật khẩu</h2>
            <div className="space-y-3">
              <Input type="password" label="Mật khẩu hiện tại" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              <Input type="password" label="Mật khẩu mới" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <Input type="password" label="Xác nhận mật khẩu mới" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              <Button onClick={handleChangePassword} isLoading={updatingPassword}>Đổi mật khẩu</Button>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Giao diện</h2>
            <div className="flex items-center justify-between">
              <span>Chế độ tối</span>
              <button
                onClick={toggleTheme}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-300 dark:bg-indigo-600 transition"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <p className="text-sm text-gray-500">Hiện tại: {theme === 'dark' ? 'Tối' : 'Sáng'}</p>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Cài đặt thông báo (demo)</h2>
            <p className="text-sm text-gray-500">Bạn sẽ nhận được thông báo từ hệ thống qua email? (Tính năng sẽ được cập nhật sau)</p>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="emailNotif" className="rounded" />
              <label htmlFor="emailNotif">Nhận thông báo qua email</label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}