// src/models/User.ts
import { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'user' | 'admin' | 'moderator';
  isBanned: boolean;
  createdAt: Timestamp;
  lastLogin?: Timestamp;
  points?: number;      // Thêm điểm tích lũy
  level?: number;       // Thêm cấp độ
}