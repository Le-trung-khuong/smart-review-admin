// src/pages/courses/CourseListPage.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, BookOpenIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useCoursesViewModel } from '@/viewmodels/useCoursesViewModel';
import { Spinner, EmptyState, ErrorState, Button, ConfirmDialog, Input } from '@/components/common';
import type { Course } from '@/models/Course';

export default function CourseListPage() {
  const { courses, loading, error, deleteCourse } = useCoursesViewModel();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Khóa học</h1>
        <Link to="/courses/new">
          <Button variant="primary" className="w-full sm:w-auto">
            <PlusIcon className="w-5 h-5 mr-2" />
            Tạo khóa học mới
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          type="search"
          placeholder="Tìm kiếm khóa học..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <EmptyState
          title="Không có khóa học nào"
          description={searchTerm ? "Không tìm thấy khóa học phù hợp" : "Hãy tạo khóa học đầu tiên"}
          action={{
            label: "Tạo khóa học",
            onClick: () => (window.location.href = "/courses/new"),
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} onDelete={() => setDeleteId(course.id)} />
          ))}
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Xóa khóa học"
        message="Bạn có chắc chắn muốn xóa khóa học này? Hành động này không thể hoàn tác."
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        onConfirm={() => {
          if (deleteId) deleteCourse(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
        variant="danger"
      />
    </div>
  );
}

// Component con cho mỗi course card
function CourseCard({ course, onDelete }: { course: Course; onDelete: () => void }) {
  const [imageError, setImageError] = useState(false);
  
  return (
    <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-200 dark:border-gray-700">
      {/* Image */}
      <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
        {course.imageUrl && !imageError ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
            <BookOpenIcon className="w-12 h-12" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
          {course.title}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
          {course.description}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <Link to={`/courses/${course.id}/lessons`}>
            <Button variant="outline" size="sm">
              <BookOpenIcon className="w-4 h-4 mr-1" />
              Bài học
            </Button>
          </Link>
          <div className="flex gap-1">
            <Link to={`/courses/${course.id}/edit`}>
              <Button variant="ghost" size="sm" aria-label="Sửa">
                <PencilIcon className="w-4 h-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={onDelete} aria-label="Xóa" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
              <TrashIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}