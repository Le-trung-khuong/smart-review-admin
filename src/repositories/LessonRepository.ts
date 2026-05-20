// src/repositories/LessonRepository.ts
import { BaseRepository } from './BaseRepository';
import type { Lesson } from '@/models/Lesson';
import { where, orderBy, getDocs } from '@/firebase/firestore';

export class LessonRepository extends BaseRepository<Lesson> {
  constructor() {
    super('lessons');
  }

  async getByCourseId(courseId: string): Promise<Lesson[]> {
    const q = this.query([where('courseId', '==', courseId), orderBy('order', 'asc')]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Lesson));
  }

  // Helper để tạo constraints dùng với useCollection (nếu hook hỗ trợ)
  queryByCourseId(courseId: string) {
    return where('courseId', '==', courseId);
  }

  orderByOrder() {
    return orderBy('order', 'asc');
  }
}