// src/repositories/UserRepository.ts
import { BaseRepository } from './BaseRepository';
import type { User } from '@/models/User';
import { orderBy, getDocs } from '@/firebase/firestore'; // thêm getDocs

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super('users');
  }

  async getAllSorted(): Promise<User[]> {
    const q = this.query([orderBy('createdAt', 'desc')]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  }

  async setBanStatus(userId: string, isBanned: boolean): Promise<void> {
    await this.update(userId, { isBanned });
  }

  async setRole(userId: string, role: User['role']): Promise<void> {
    await this.update(userId, { role });
  }

  async updatePoints(userId: string, pointsIncrement: number): Promise<void> {
    const user = await this.getById(userId);
    const newPoints = (user?.points || 0) + pointsIncrement;
    await this.update(userId, { points: newPoints });
  }
}