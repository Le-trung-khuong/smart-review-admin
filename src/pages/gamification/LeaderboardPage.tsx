// src/pages/gamification/LeaderboardPage.tsx
import { useState, useEffect } from 'react';
import { UserGroupIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { Spinner, ErrorState, EmptyState } from '@/components/common';
import { UserRepository } from '@/repositories/UserRepository';
import type { User } from '@/models/User';

// Tạo component Medal inline
const MedalIcon = ({ rank }: { rank: number }) => {
  if (rank === 1) return <TrophyIcon className="w-5 h-5 text-yellow-500" />;
  if (rank === 2) return <span className="text-gray-400 text-lg">🥈</span>;
  if (rank === 3) return <span className="text-amber-600 text-lg">🥉</span>;
  return <span className="w-5 h-5 text-center text-sm text-gray-500">{rank}</span>;
};

export default function LeaderboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const userRepo = new UserRepository();
        const allUsers = await userRepo.getAll();
        const sorted = [...allUsers].sort((a, b) => (b.points || 0) - (a.points || 0));
        setUsers(sorted.slice(0, 20));
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải bảng xếp hạng'));
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <UserGroupIcon className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bảng xếp hạng người dùng</h1>
      </div>
      {users.length === 0 ? (
        <EmptyState title="Chưa có dữ liệu" description="Hãy đảm bảo người dùng có điểm số" />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hạng</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Người dùng</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((user, idx) => (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-4 py-3"><MedalIcon rank={idx + 1} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {user.photoURL ? (
                        <img src={user.photoURL} className="w-8 h-8 rounded-full" alt="" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-indigo-600">{user.displayName?.charAt(0) || user.email.charAt(0)}</span>
                        </div>
                      )}
                      <span className="font-medium">{user.displayName || user.email.split('@')[0]}</span>
                    </div>
                   </td>
                  <td className="px-4 py-3 text-right font-bold text-indigo-600 dark:text-indigo-400">{user.points || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}