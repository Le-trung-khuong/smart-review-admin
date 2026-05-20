import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './ProtectedRoute';

import AdminGuard from '@/components/guards/AdminGuard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AuthLayout from '@/components/layout/AuthLayout';

import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';

import CourseListPage from '@/pages/courses/CourseListPage';
import CourseFormPage from '@/pages/courses/CourseFormPage';

import LessonListPage from '@/pages/lessons/LessonListPage';
import LessonFormPage from '@/pages/lessons/LessonFormPage';

import FlashcardListPage from '@/pages/flashcards/FlashcardListPage';
import FlashcardFormPage from '@/pages/flashcards/FlashcardFormPage';

import UserListPage from '@/pages/users/UserListPage';

import AchievementsPage from '@/pages/gamification/AchievementsPage';
import LeaderboardPage from '@/pages/gamification/LeaderboardPage';

import CommunityPage from '@/pages/community/CommunityPage';

import NotificationsPage from '@/pages/notifications/NotificationsPage';

import SettingsPage from '@/pages/settings/SettingsPage';

export default function AppRouter() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Toaster position="top-right" />

        <Routes>
          {/* Auth */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminGuard />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<DashboardPage />} />

                <Route path="/courses" element={<CourseListPage />} />
                <Route path="/courses/new" element={<CourseFormPage />} />
                <Route
                  path="/courses/:id/edit"
                  element={<CourseFormPage />}
                />

                <Route
                  path="/courses/:courseId/lessons"
                  element={<LessonListPage />}
                />

                <Route
                  path="/courses/:courseId/lessons/new"
                  element={<LessonFormPage />}
                />

                <Route
                  path="/courses/:courseId/lessons/:lessonId/edit"
                  element={<LessonFormPage />}
                />

                <Route
                  path="/courses/:courseId/lessons/:lessonId/flashcards"
                  element={<FlashcardListPage />}
                />

                <Route
                  path="/courses/:courseId/lessons/:lessonId/flashcards/new"
                  element={<FlashcardFormPage />}
                />

                <Route
                  path="/flashcards/:id/edit"
                  element={<FlashcardFormPage />}
                />

                <Route path="/users" element={<UserListPage />} />

                <Route
                  path="/gamification/achievements"
                  element={<AchievementsPage />}
                />

                <Route
                  path="/gamification/leaderboard"
                  element={<LeaderboardPage />}
                />

                <Route path="/community" element={<CommunityPage />} />

                <Route
                  path="/notifications"
                  element={<NotificationsPage />}
                />

                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}