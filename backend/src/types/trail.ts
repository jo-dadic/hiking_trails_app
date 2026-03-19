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

type TrailComment = {
  id: number;
  author: string;
  content: string;
  createdAt: string;
};

type CreateTrailCommentInput = {
  trailId: number;
  userId: number;
  username: string;
  content: string;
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
