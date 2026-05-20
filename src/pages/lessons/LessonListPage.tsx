// src/pages/lessons/LessonListPage.tsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button, ConfirmDialog, Spinner, EmptyState, ErrorState } from '@/components/common';
import { LessonRepository } from '@/repositories/LessonRepository';
import { useDocument } from '@/hooks/useDocument';
import type { Lesson } from '@/models/Lesson';
import toast from 'react-hot-toast';

export default function LessonListPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const lessonRepo = new LessonRepository();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // Lấy thông tin course
  const { data: course, loading: loadingCourse, error: courseError } = useDocument('courses', courseId);

  useEffect(() => {
    if (!courseId) return;
    const unsubscribe = lessonRepo.subscribe(
      [lessonRepo.queryByCourseId(courseId), lessonRepo.orderByOrder()],
      (data) => {
        setLessons(data);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [courseId, lessonRepo]);

  const loadingOverall = loadingCourse || loading;
  const errorOverall = courseError || error;

  const handleDelete = async () => {
    if (deleteId) {
      await lessonRepo.delete(deleteId);
      toast.success('Bài học đã được xóa');
      setDeleteId(null);
    }
  };

  const handleReorder = async (lesson: Lesson, direction: 'up' | 'down') => {
    if (reordering) return;
    setReordering(true);
    try {
      const currentIndex = lessons.findIndex(l => l.id === lesson.id);
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= lessons.length) return;

      const targetLesson = lessons[targetIndex];
      // Hoán đổi order
      await lessonRepo.update(lesson.id, { order: targetLesson.order });
      await lessonRepo.update(targetLesson.id, { order: lesson.order });
      toast.success('Đã cập nhật thứ tự');
      // Reload data
      const unsub = lessonRepo.subscribe(
        [lessonRepo.queryByCourseId(courseId!), lessonRepo.orderByOrder()],
        (data) => setLessons(data)
      );
      unsub();
    } catch {
      toast.error('Lỗi khi thay đổi thứ tự');
    } finally {
      setReordering(false);
    }
  };

  if (loadingOverall) return <Spinner fullPage />;
  if (errorOverall) return <ErrorState message={errorOverall.message} onRetry={() => window.location.reload()} />;
  if (!course) return <ErrorState message="Không tìm thấy khóa học" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate('/courses')} className="p-2">
            <ArrowLeftIcon className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Bài học: {course.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Quản lý các bài học trong khóa học
            </p>
          </div>
        </div>
        <Link to={`/courses/${courseId}/lessons/new`}>
          <Button variant="primary" className="w-full sm:w-auto">
            <PlusIcon className="w-5 h-5 mr-2" />
            Thêm bài học
          </Button>
        </Link>
      </div>

      {/* Lessons List */}
      {lessons.length === 0 ? (
        <EmptyState
          title="Chưa có bài học"
          description="Hãy tạo bài học đầu tiên cho khóa học này"
          action={{
            label: "Tạo bài học",
            onClick: () => navigate(`/courses/${courseId}/lessons/new`),
          }}
        />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {lessons.map((lesson, idx) => (
              <div key={lesson.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                        #{lesson.order}
                      </span>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {lesson.title}
                      </h3>
                    </div>
                    {lesson.videoUrl && (
                      <p className="text-xs text-gray-500 mt-1 truncate max-w-md">
                        🎥 {lesson.videoUrl}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReorder(lesson, 'up')}
                      disabled={idx === 0 || reordering}
                      aria-label="Lên trên"
                    >
                      <ArrowUpIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReorder(lesson, 'down')}
                      disabled={idx === lessons.length - 1 || reordering}
                      aria-label="Xuống dưới"
                    >
                      <ArrowDownIcon className="w-4 h-4" />
                    </Button>
                    <Link to={`/courses/${courseId}/lessons/${lesson.id}/edit`}>
                      <Button variant="ghost" size="sm" aria-label="Sửa">
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(lesson.id)}
                      aria-label="Xóa"
                      className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                    <Link to={`/courses/${courseId}/lessons/${lesson.id}/flashcards`}>
                      <Button variant="outline" size="sm">
                        Flashcards
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Xóa bài học"
        message="Bạn có chắc chắn muốn xóa bài học này? Các flashcard liên quan cũng sẽ bị xóa."
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        variant="danger"
      />
    </div>
  );
}