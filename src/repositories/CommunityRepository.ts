// src/repositories/CommunityRepository.ts (cập nhật phần MessageRepository)
import { BaseRepository } from './BaseRepository';
import type { Room, Message } from '@/models/Community';
import { where, orderBy, limit as limitQuery, getDocs, doc } from '@/firebase/firestore';
import { writeBatch } from 'firebase/firestore';
import { db } from '@/firebase/config';

export class RoomRepository extends BaseRepository<Room> {
  constructor() {
    super('rooms');
  }
}

export class MessageRepository extends BaseRepository<Message> {
  constructor() {
    super('messages');
  }

  async getMessagesByRoom(roomId: string, limitCount = 50): Promise<Message[]> {
    const q = this.query([
      where('roomId', '==', roomId),
      orderBy('createdAt', 'desc'),
      limitQuery(limitCount)
    ]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Message));
  }

  async deleteRoomMessages(roomId: string): Promise<void> {
    const messages = await this.getMessagesByRoom(roomId, 1000);
    if (messages.length === 0) return;
    const batch = writeBatch(db);
    messages.forEach(msg => {
      batch.delete(doc(db, 'messages', msg.id));
    });
    await batch.commit();
  }

  // Helper để tạo constraints dùng với subscribe
  queryByRoomId(roomId: string) {
    return where('roomId', '==', roomId);
  }

  orderByCreatedAtDesc() {
    return orderBy('createdAt', 'desc');
  }
}