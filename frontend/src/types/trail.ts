export interface Trail {
  id: number;
  name: string;
  location: string;
  distanceKm: number;
  durationMinutes: number;
  difficulty: string;
  createdAt: string;
}

export interface DifficultyLevel {
  id: number;
  code: string;
  label: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface TrailComment {
  id: number;
  author: string;
  content: string;
  createdAt: string;
}

export interface TrailDetails extends Trail {
  author: string | null;
  description: string;
  comments: TrailComment[];
}
