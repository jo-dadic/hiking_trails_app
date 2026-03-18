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

export interface TrailComment {
  id: number;
  author: string;
  content: string;
  createdAt: string;
}

export interface TrailDetails extends Trail {
  description: string;
  comments: TrailComment[];
}
