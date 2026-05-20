// src/repositories/NotificationRepository.ts
import { BaseRepository } from './BaseRepository';
import type { Notification } from '@/models/Notification';
import { where, orderBy, getDocs } from '@/firebase/firestore';

export class NotificationRepository extends BaseRepository<Notification> {
  constructor() {
    super('notifications');
  }

  async getByUserId(userId: string): Promise<Notification[]> {
    const q = this.query([
      where('userId', 'in', [userId, 'all']),
      orderBy('createdAt', 'desc')
    ]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notification));
  }

  async markAsRead(notificationId: string): Promise<void> {
    await this.update(notificationId, { read: true });
  }

  async markAllAsRead(userId: string): Promise<void> {
    const notifications = await this.getByUserId(userId);
    const unread = notifications.filter(n => !n.read);
    await Promise.all(unread.map(n => this.update(n.id, { read: true })));
  }

  // Lấy tất cả notification (cho admin)
  async getAllNotifications(): Promise<Notification[]> {
    const q = this.query([orderBy('createdAt', 'desc')]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notification));
  }
}