// src/pages/dashboard/DashboardPage.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpenIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CpuChipIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Spinner, ErrorState } from '@/components/common';
import { CourseRepository } from '@/repositories/CourseRepository';
import { UserRepository } from '@/repositories/UserRepository';
import { LessonRepository } from '@/repositories/LessonRepository';
import { FlashcardRepository } from '@/repositories/FlashcardRepository';
import type { Course } from '@/models/Course';
import type { User } from '@/models/User';
import type { ComponentType } from 'react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    courses: 0,
    users: 0,
    lessons: 0,
    flashcards: 0,
  });
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseRepo = new CourseRepository();
        const userRepo = new UserRepository();
        const lessonRepo = new LessonRepository();
        const flashcardRepo = new FlashcardRepository();

        const [courses, users, lessons, flashcards] = await Promise.all([
          courseRepo.getAll(),
          userRepo.getAll(),
          lessonRepo.getAll(),
          flashcardRepo.getAll(),
        ]);

        setStats({
          courses: courses.length,
          users: users.length,
          lessons: lessons.length,
          flashcards: flashcards.length,
        });

        // Lấy 5 khóa học gần đây (theo updatedAt giảm dần)
        const sortedCourses = [...courses].sort((a, b) => {
          const dateA = a.updatedAt?.toDate?.() || new Date(0);
          const dateB = b.updatedAt?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
        setRecentCourses(sortedCourses.slice(0, 5));

        // Lấy 5 người dùng gần đây
        const sortedUsers = [...users].sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB.getTime() - dateA.getTime();
        });
        setRecentUsers(sortedUsers.slice(0, 5));
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải dữ liệu'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  // Dữ liệu cho biểu đồ tròn (phân bố nội dung)
  const pieData = [
    { name: 'Khóa học', value: stats.courses, color: '#6366f1' },
    { name: 'Bài học', value: stats.lessons, color: '#8b5cf6' },
    { name: 'Flashcards', value: stats.flashcards, color: '#a855f7' },
  ];

  // Dữ liệu giả cho biểu đồ đường (đăng ký người dùng theo tháng)
  // Trong thực tế bạn nên lấy từ collection users và nhóm theo tháng
  const userTrendData = [
    { month: 'T1', users: 12 },
    { month: 'T2', users: 19 },
    { month: 'T3', users: 15 },
    { month: 'T4', users: 27 },
    { month: 'T5', users: 34 },
    { month: 'T6', users: 42 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Tổng quan</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Chào mừng bạn đến với bảng điều khiển Smart Review
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng khóa học"
          value={stats.courses}
          icon={BookOpenIcon}
          color="bg-blue-500"
          link="/courses"
        />
        <StatCard
          title="Tổng người dùng"
          value={stats.users}
          icon={UserGroupIcon}
          color="bg-green-500"
          link="/users"
        />
        <StatCard
          title="Bài học"
          value={stats.lessons}
          icon={AcademicCapIcon}
          color="bg-purple-500"
        />
        <StatCard
          title="Flashcards"
          value={stats.flashcards}
          icon={CpuChipIcon}
          color="bg-orange-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Phân bố nội dung
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart - User Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Xu hướng người dùng
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-500 text-center mt-2">
            * Dữ liệu minh họa, bạn có thể thay bằng số liệu thực từ Firebase
          </p>
        </div>
      </div>

      {/* Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Courses */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="font-semibold text-gray-900 dark:text-white">Khóa học gần đây</h2>
            <Link to="/courses" className="text-sm text-indigo-600 hover:text-indigo-700">
              Xem tất cả
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentCourses.length === 0 ? (
              <div className="p-4 text-center text-gray-500">Chưa có khóa học nào</div>
            ) : (
              recentCourses.map((course) => (
                <div key={course.id} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <Link to={`/courses/${course.id}/lessons`} className="block">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{course.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-md">{course.description}</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {course.updatedAt?.toDate?.().toLocaleDateString('vi-VN') || 'Mới'}
                      </span>
                    </div>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="font-semibold text-gray-900 dark:text-white">Người dùng mới</h2>
            <Link to="/users" className="text-sm text-indigo-600 hover:text-indigo-700">
              Xem tất cả
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentUsers.length === 0 ? (
              <div className="p-4 text-center text-gray-500">Chưa có người dùng</div>
            ) : (
              recentUsers.map((user) => (
                <div key={user.id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                            {user.displayName?.charAt(0) || user.email.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.displayName || user.email.split('@')[0]}
                        </p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {user.role}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">
                        {user.createdAt?.toDate?.().toLocaleDateString('vi-VN') || ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Định nghĩa component StatCardContent bên ngoài hàm StatCard
const StatCardContent = ({ title, value, icon: Icon, color }: { title: string; value: number; icon: any; color: string }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
      </div>
      <div className={`${color} p-3 rounded-full bg-opacity-10 dark:bg-opacity-20`}>
        <Icon className="w-6 h-6 text-gray-700 dark:text-gray-200" />
      </div>
    </div>
  </div>
);

function StatCard({ title, value, icon, color, link }: { title: string; value: number; icon: any; color: string; link?: string }) {
  const content = <StatCardContent title={title} value={value} icon={icon} color={color} />;
  if (link) return <Link to={link}>{content}</Link>;
  return content;
}