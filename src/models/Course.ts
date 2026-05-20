import { Timestamp } from 'firebase/firestore';
export interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  order: number;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}