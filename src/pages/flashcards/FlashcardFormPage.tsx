// src/pages/flashcards/FlashcardFormPage.tsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button, Input, Spinner } from '@/components/common';
import { useDocument } from '@/hooks/useDocument';
import { useStorageUpload } from '@/hooks/useStorageUpload';
import { FlashcardRepository } from '@/repositories/FlashcardRepository';
import type { Flashcard } from '@/models/Flashcard';

interface FlashcardFormData {
  question: string;
  answer: string;
  order: number;
}

export default function FlashcardFormPage() {
  const { courseId, lessonId, id } = useParams<{ courseId: string; lessonId: string; id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const flashcardRepo = new FlashcardRepository();
  const { data: lesson, loading: loadingLesson } = useDocument('lessons', lessonId);
  const { data: existingFlashcard, loading: loadingFlashcard } = useDocument<Flashcard>('flashcards', id);
  const { uploadFile, uploading } = useStorageUpload('flashcards');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FlashcardFormData>({
    defaultValues: {
      question: '',
      answer: '',
      order: 0,
    },
  });

  useEffect(() => {
    if (isEditMode && existingFlashcard) {
      reset({
        question: existingFlashcard.question,
        answer: existingFlashcard.answer,
        order: existingFlashcard.order,
      });
      if (existingFlashcard.imageUrl) {
        setImagePreview(existingFlashcard.imageUrl);
      }
    } else if (lessonId) {
      const getMaxOrder = async () => {
        try {
          const flashcards = await flashcardRepo.getByLessonId(lessonId);
          const maxOrder = flashcards.reduce((max, f) => Math.max(max, f.order), 0);
          reset({ question: '', answer: '', order: maxOrder + 1 });
        } catch (err) {
          console.error(err);
        }
      };
      getMaxOrder();
    }
  }, [isEditMode, existingFlashcard, lessonId, reset, flashcardRepo]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ảnh không được vượt quá 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn file ảnh');
        return;
      }
      setImageFile(file);
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async (data: FlashcardFormData) => {
    if (!lessonId) {
      toast.error('Không tìm thấy bài học');
      return;
    }
    setIsSubmitting(true);
    try {
      let imageUrl = existingFlashcard?.imageUrl || '';
      if (imageFile) {
        const uploadedUrl = await uploadFile(imageFile);
        if (uploadedUrl) imageUrl = uploadedUrl;
        else throw new Error('Upload ảnh thất bại');
      }

      const flashcardData = {
        lessonId,
        question: data.question,
        answer: data.answer,
        order: data.order,
        imageUrl: imageUrl || undefined,
      };

      if (isEditMode && id) {
        await flashcardRepo.update(id, flashcardData);
        toast.success('Cập nhật flashcard thành công');
      } else {
        await flashcardRepo.add(flashcardData);
        toast.success('Tạo flashcard thành công');
      }
      navigate(`/courses/${courseId}/lessons/${lessonId}/flashcards`);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingLesson || (isEditMode && loadingFlashcard)) {
    return <Spinner fullPage />;
  }
  if (!lesson) {
    return <div className="text-center py-12">Không tìm thấy bài học</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(`/courses/${courseId}/lessons/${lessonId}/flashcards`)} className="p-2">
          <ArrowLeftIcon className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            {isEditMode ? 'Chỉnh sửa flashcard' : 'Thêm flashcard mới'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Bài học: {lesson.title}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Image Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Hình ảnh (tùy chọn)</label>
          <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
            {imagePreview ? (
              <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="w-32 h-32 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
                <PhotoIcon className="w-8 h-8 text-gray-400" />
                <span className="text-xs text-gray-500 mt-1">Chưa có ảnh</span>
              </div>
            )}
            <div className="flex-1">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-gray-700 dark:file:text-indigo-300"
              />
              <p className="mt-1 text-xs text-gray-500">PNG, JPG, JPEG tối đa 5MB</p>
            </div>
          </div>
        </div>

        {/* Question */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Câu hỏi *</label>
          <textarea
            {...register('question', { required: 'Vui lòng nhập câu hỏi' })}
            rows={3}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Nhập câu hỏi"
          />
          {errors.question && <p className="text-xs text-red-500">{errors.question.message}</p>}
        </div>

        {/* Answer */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Đáp án *</label>
          <textarea
            {...register('answer', { required: 'Vui lòng nhập đáp án' })}
            rows={3}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Nhập đáp án"
          />
          {errors.answer && <p className="text-xs text-red-500">{errors.answer.message}</p>}
        </div>

        {/* Order */}
        <Input
          label="Thứ tự"
          type="number"
          {...register('order', { valueAsNumber: true, min: 0 })}
          error={errors.order?.message}
          placeholder="Số thứ tự hiển thị"
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" type="button" onClick={() => navigate(`/courses/${courseId}/lessons/${lessonId}/flashcards`)}>
            Hủy
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting || uploading}>
            {isEditMode ? 'Cập nhật' : 'Tạo mới'}
          </Button>
        </div>
      </form>
    </div>
  );
}