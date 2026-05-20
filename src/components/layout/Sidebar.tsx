import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/courses', label: 'Khoá học', icon: '📚' },
  { to: '/users', label: 'Người dùng', icon: '👥' },
  { to: '/gamification/achievements', label: 'Achievements', icon: '🏆' },
  { to: '/gamification/leaderboard', label: 'BXH', icon: '📈' },
  { to: '/community', label: 'Cộng đồng', icon: '💬' },
  { to: '/notifications', label: 'Thông báo', icon: '🔔' },
  { to: '/settings', label: 'Cài đặt', icon: '⚙️' },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      <div className="h-16 flex items-center px-4 font-bold text-xl text-indigo-600 dark:text-indigo-400">
        SMART REVIEW
      </div>
      <nav className="flex-1 px-2 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-50 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span> {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}