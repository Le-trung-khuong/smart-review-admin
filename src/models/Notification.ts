import type { Timestamp } from 'firebase/firestore';
export interface Notification {
  id: string;
  userId: string | 'all';
  title: string;
  body: string;
  data?: Record<string, string>;
  read: boolean;
  createdAt?: Timestamp;
}