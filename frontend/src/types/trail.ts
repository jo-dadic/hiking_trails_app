import type { TrailComment } from "./comment";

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

export interface TrailDetails extends Trail {
  author: string | null;
  description: string;
  comments: TrailComment[];
}
