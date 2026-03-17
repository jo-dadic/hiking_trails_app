import type { Trail } from "../types/trail";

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

const trailDetailsById: Record<number, TrailDetails> = {
  1: {
    id: 1,
    name: "Medvednica Forest Loop",
    location: "Zagreb, Croatia",
    distanceKm: 8.4,
    durationMinutes: 165,
    difficulty: "Easy",
    createdAt: "2026-03-12T09:30:00.000Z",
    description:
      "A calm forest trail with a steady incline, shaded sections, and a few scenic clearings near the top.",
    comments: [
      {
        id: 1,
        author: "Ana",
        content: "Very pleasant route. Great for a relaxed weekend hike.",
        createdAt: "2026-03-14T08:10:00.000Z",
      },
      {
        id: 2,
        author: "Marko",
        content: "Trail was well marked and the views near the ridge were worth it.",
        createdAt: "2026-03-15T12:45:00.000Z",
      },
    ],
  },
  2: {
    id: 2,
    name: "Velebit Ridge Pass",
    location: "Velebit, Croatia",
    distanceKm: 14.2,
    durationMinutes: 320,
    difficulty: "Hard",
    createdAt: "2026-03-10T06:45:00.000Z",
    description:
      "Long exposed sections and stronger elevation gain make this a solid full-day option for experienced hikers.",
    comments: [
      {
        id: 3,
        author: "Ivana",
        content: "Beautiful but demanding. Bring enough water and start early.",
        createdAt: "2026-03-13T07:20:00.000Z",
      },
    ],
  },
  3: {
    id: 3,
    name: "Plitvice Lakes Walk",
    location: "Plitvice Lakes, Croatia",
    distanceKm: 6.1,
    durationMinutes: 140,
    difficulty: "Medium",
    createdAt: "2026-03-08T10:15:00.000Z",
    description:
      "A scenic route with wooden paths, waterfalls, and moderate foot traffic through the park area.",
    comments: [
      {
        id: 4,
        author: "Petra",
        content: "Perfect if you want scenery without a very technical hike.",
        createdAt: "2026-03-11T15:30:00.000Z",
      },
      {
        id: 5,
        author: "Luka",
        content: "Expect more people around midday, but still a beautiful walk.",
        createdAt: "2026-03-16T09:05:00.000Z",
      },
    ],
  },
};

export const getMockTrailDetails = (trail: Trail): TrailDetails => {
  return (
    trailDetailsById[trail.id] ?? {
      ...trail,
      description:
        "This is placeholder trail detail content for the upcoming backend detail endpoint.",
      comments: [
        {
          id: 1000 + trail.id,
          author: "Demo User",
          content: "Comments for this trail will come from the API in the next step.",
          createdAt: trail.createdAt,
        },
      ],
    }
  );
};
