import { BaseRepository } from './BaseRepository';
import type { Achievement, LeaderboardEntry } from '@/models/Gamification';
import { orderBy, getDocs, limit } from '@/firebase/firestore';

export class AchievementRepository extends BaseRepository<Achievement> {
  constructor() {
    super('achievements');
  }
}

export class LeaderboardRepository extends BaseRepository<LeaderboardEntry> {
  constructor() {
    super('leaderboard');
  }

  async getTopUsers(limitCount = 10): Promise<LeaderboardEntry[]> {
    const q = this.query([orderBy('points', 'desc'), limit(limitCount)]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as LeaderboardEntry));
  }
}