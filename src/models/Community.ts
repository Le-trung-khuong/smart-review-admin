import type { Timestamp } from 'firebase/firestore';

export interface Room {
  id: string;
  name: string;
  description: string;
  createdBy: string;
}
export interface Message {
  id: string;
  roomId: string;
  userId: string;
  text: string;
  createdAt?: Timestamp;
}