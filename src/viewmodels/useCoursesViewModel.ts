import { useCallback } from 'react';
import { useCollection } from '@/hooks/useCollection';
import { CourseRepository } from '@/repositories/CourseRepository';
import toast from 'react-hot-toast';
import type { Course } from '@/models/Course';

const courseRepo = new CourseRepository();

export function useCoursesViewModel() {
  const { data: courses, loading, error } = useCollection(courseRepo);

  const addCourse = useCallback(async (course: Omit<Course, 'id'>) => {
    try {
      await courseRepo.add(course);
      toast.success('Khoá học đã được tạo');
    } catch (e: any) {
      toast.error(`Lỗi: ${e.message}`);
      throw e;
    }
  }, []);

  const updateCourse = useCallback(async (id: string, updates: Partial<Course>) => {
    try {
      await courseRepo.update(id, updates);
      toast.success('Đã cập nhật');
    } catch (e: any) {
      toast.error(`Lỗi: ${e.message}`);
    }
  }, []);

  const deleteCourse = useCallback(async (id: string) => {
    try {
      await courseRepo.delete(id);
      toast.success('Đã xoá');
    } catch (e: any) {
      toast.error(`Lỗi: ${e.message}`);
    }
  }, []);

  return { courses, loading, error, addCourse, updateCourse, deleteCourse };
}