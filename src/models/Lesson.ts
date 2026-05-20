import type { Timestamp } from 'firebase/firestore';
export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  order: number;
  videoUrl?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}