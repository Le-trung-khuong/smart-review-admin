import { BaseRepository } from './BaseRepository';
import type { Course } from '@/models/Course';
import { orderBy } from '@/firebase/firestore';

export class CourseRepository extends BaseRepository<Course> {
  constructor() {
    super('courses');
  }

  subscribeAll(callback: (courses: Course[]) => void, onError?: (e: Error) => void) {
    return this.subscribe([orderBy('order', 'asc')], callback, onError);
  }
}