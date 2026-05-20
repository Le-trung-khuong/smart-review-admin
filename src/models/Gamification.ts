export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: string;
}

// Có thể thêm LeaderboardEntry nếu chưa có
export interface LeaderboardEntry {
  id: string;
  userId: string;
  points: number;
  rank?: number;
}