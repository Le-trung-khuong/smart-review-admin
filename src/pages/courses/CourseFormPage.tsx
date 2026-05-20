// src/pages/courses/CourseFormPage.tsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button, Input, Spinner } from '@/components/common';
import { useDocument } from '@/hooks/useDocument';
import { useStorageUpload } from '@/hooks/useStorageUpload';
import { CourseRepository } from '@/repositories/CourseRepository';
import type { Course } from '@/models/Course';

interface CourseFormData {
  title: string;
  description: string;
  order: number;
}

export default function CourseFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const courseRepo = new CourseRepository();
  const { data: existingCourse, loading: loadingCourse } = useDocument<Course>('courses', id);
  const { uploadFile, uploading } = useStorageUpload('courses');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CourseFormData>({
    defaultValues: {
      title: '',
      description: '',
      order: 0,
    },
  });

  // Load existing course data when editing
  useEffect(() => {
  if (isEditMode && existingCourse) {
    reset({
      title: existingCourse.title,
      description: existingCourse.description,
      order: existingCourse.order,
    });
    // Đặt image preview riêng, không trong effect reset
  }
}, [isEditMode, existingCourse, reset]);

// Effect riêng cho image preview (đây là cách chấp nhận được)
useEffect(() => {
  if (existingCourse?.imageUrl) {
    setImagePreview(existingCourse.imageUrl);
  }
}, [existingCourse?.imageUrl]);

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

  const onSubmit = async (data: CourseFormData) => {
    setIsSubmitting(true);
    try {
      let imageUrl = existingCourse?.imageUrl || '';
      if (imageFile) {
        const uploadResult = await uploadFile(imageFile);
        if (uploadResult) imageUrl = uploadResult;
        else throw new Error('Upload ảnh thất bại');
      }

      const courseData = {
  title: data.title,
  description: data.description,
  order: data.order,
  imageUrl: imageUrl,
  createdBy: existingCourse?.createdBy || 'admin',
  // Không có updatedAt, createdAt
};

      if (isEditMode && id) {
        await courseRepo.update(id, courseData);
        toast.success('Cập nhật khóa học thành công');
      } else {
        await courseRepo.add(courseData);
        toast.success('Tạo khóa học thành công');
      }
      navigate('/courses');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingCourse && isEditMode) {
    return <Spinner fullPage />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/courses')} className="p-2">
          <ArrowLeftIcon className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {isEditMode ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'}
        </h1>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Image Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ảnh khóa học</label>
          <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
            {imagePreview ? (
              <div className="relative w-40 h-40 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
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
              <div className="w-40 h-40 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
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

        {/* Title */}
        <Input
          label="Tên khóa học *"
          {...register('title', { required: 'Vui lòng nhập tên khóa học' })}
          error={errors.title?.message}
          placeholder="Nhập tên khóa học"
        />

        {/* Description */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mô tả</label>
          <textarea
            {...register('description')}
            rows={4}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Nhập mô tả khóa học"
          />
        </div>

        {/* Order */}
        <Input
          label="Thứ tự"
          type="number"
          {...register('order', { valueAsNumber: true, min: 0 })}
          error={errors.order?.message}
          placeholder="Số thứ tự hiển thị"
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" type="button" onClick={() => navigate('/courses')}>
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