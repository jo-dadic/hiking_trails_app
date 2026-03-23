type Trail = {
  id: number;
  name: string;
  location: string;
  distanceKm: number;
  durationMinutes: number;
  difficulty: string;
  author: string | null;
  createdAt: string;
};

type TrailDetails = Trail & {
  description: string;
  comments: TrailComment[];
};

type GetTrailsFilters = {
  difficulty?: string;
  duration?: string;
  distance?: string;
};

type NewTrailRequest = {
  userId?: number;
  username: string;
  trailName: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description: string | null;
};

type TrailComment = {
  id: number;
  author: string;
  content: string;
  createdAt: string;
};

type NewCommentRequest = {
  trailId: number;
  userId: number;
  username: string;
  content: string;
};
