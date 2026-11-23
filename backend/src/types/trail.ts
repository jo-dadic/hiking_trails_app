type Trail = {
  id: number;
  name: string;
  location: string;
  distanceKm: number;
  durationMinutes: number;
  difficultyId: number;
  difficulty: string;
  elevationGainMeters: number | null;
  author: string | null;
  createdAt: string | null;
};

type TrailDetails = Trail & {
  description: string | null;
  comments: TrailComment[];
};

type GetTrailsFilters = {
  difficulty?: string;
  duration?: string;
  distance?: string;
};

type NewTrailRequest = {
  userId: number;
  username: string;
  trailName: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description: string | null;
  elevationGainMeters: number | null;
};

type TrailComment = {
  id: number;
  author: string;
  content: string;
  createdAt: string | null;
};

type NewCommentRequest = {
  trailId: number;
  userId: number;
  username: string;
  content: string;
};
