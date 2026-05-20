import { useAuth } from '@/contexts/useAuth';
import { useTheme } from '@/contexts/ThemeContext';

export default function Topbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 md:px-6">
      <div className="md:hidden text-xl font-bold text-indigo-600">SMART REVIEW</div>
      <div className="flex items-center gap-3 ml-auto">
        <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <span className="text-sm">{user?.email}</span>
        <button onClick={logout} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">
          Đăng xuất
        </button>
      </div>
    </header>
  );
}