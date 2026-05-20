// src/pages/lessons/LessonFormPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button, Input, Spinner } from '@/components/common';
import { useDocument } from '@/hooks/useDocument';
import { LessonRepository } from '@/repositories/LessonRepository';
import type { Lesson } from '@/models/Lesson';

interface LessonFormData {
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
}

export default function LessonFormPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const isEditMode = !!lessonId;
  const lessonRepo = new LessonRepository();
  const { data: course, loading: loadingCourse } = useDocument('courses', courseId);
  const { data: existingLesson, loading: loadingLesson } = useDocument<Lesson>('lessons', lessonId);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LessonFormData>({
    defaultValues: {
      title: '',
      content: '',
      videoUrl: '',
      order: 0,
    },
  });

  useEffect(() => {
    if (isEditMode && existingLesson) {
      reset({
        title: existingLesson.title,
        content: existingLesson.content,
        videoUrl: existingLesson.videoUrl || '',
        order: existingLesson.order,
      });
    } else if (courseId) {
      const getMaxOrder = async () => {
        try {
          const lessons = await lessonRepo.getByCourseId(courseId);
          const maxOrder = lessons.reduce((max, l) => Math.max(max, l.order), 0);
          reset({ title: '', content: '', videoUrl: '', order: maxOrder + 1 });
        } catch (error) {
          console.error(error);
        }
      };
      getMaxOrder();
    }
  }, [isEditMode, existingLesson, courseId, reset, lessonRepo]);

  const onSubmit = async (data: LessonFormData) => {
    if (!courseId) {
      toast.error('Không tìm thấy khóa học');
      return;
    }
    setIsSubmitting(true);
    try {
      const lessonData = {
        courseId,
        title: data.title,
        content: data.content,
        order: data.order,
        videoUrl: data.videoUrl || '',
        // Không cần updatedAt vì BaseRepository tự thêm
      };

      if (isEditMode && lessonId) {
        await lessonRepo.update(lessonId, lessonData);
        toast.success('Cập nhật bài học thành công');
      } else {
        await lessonRepo.add(lessonData);
        toast.success('Tạo bài học thành công');
      }
      navigate(`/courses/${courseId}/lessons`);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingCourse || (isEditMode && loadingLesson)) {
    return <Spinner fullPage />;
  }
  if (!course) {
    return <div className="text-center py-12">Không tìm thấy khóa học</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(`/courses/${courseId}/lessons`)} className="p-2">
          <ArrowLeftIcon className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {isEditMode ? 'Chỉnh sửa bài học' : 'Thêm bài học mới'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Khóa học: {course.title}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="Tiêu đề bài học *"
          {...register('title', { required: 'Vui lòng nhập tiêu đề' })}
          error={errors.title?.message}
          placeholder="Nhập tiêu đề bài học"
        />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nội dung bài học
          </label>
          <textarea
            {...register('content')}
            rows={10}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            placeholder="Nhập nội dung bài học (có thể dùng HTML hoặc Markdown)"
          />
          <p className="text-xs text-gray-500">
            Bạn có thể nhập HTML hoặc Markdown. Sau này có thể nâng cấp lên rich text editor.
          </p>
        </div>

        <Input
          label="URL video (tùy chọn)"
          {...register('videoUrl')}
          error={errors.videoUrl?.message}
          placeholder="https://youtube.com/watch?v=..."
        />

        <Input
          label="Thứ tự"
          type="number"
          {...register('order', { valueAsNumber: true, min: 0 })}
          error={errors.order?.message}
          placeholder="Số thứ tự hiển thị"
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" type="button" onClick={() => navigate(`/courses/${courseId}/lessons`)}>
            Hủy
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {isEditMode ? 'Cập nhật' : 'Tạo mới'}
          </Button>
        </div>
      </form>
    </div>
  );
}