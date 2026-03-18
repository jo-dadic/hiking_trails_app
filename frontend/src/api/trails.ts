import type { DifficultyLevel, Trail, TrailDetails } from "../types/trail";

const API_BASE_URL = "http://localhost:5000";

export interface CreateTrailPayload {
  userId?: number;
  name: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description?: string;
}

export const fetchTrails = async (): Promise<Trail[]> => {
  const response = await fetch(`${API_BASE_URL}/api/trails`);

  if (!response.ok) {
    throw new Error("Failed to fetch trails");
  }

  return response.json();
};

export const fetchDifficultyLevels = async (): Promise<DifficultyLevel[]> => {
  const response = await fetch(`${API_BASE_URL}/api/difficulty-levels`);

  if (!response.ok) {
    throw new Error("Failed to fetch difficulty levels");
  }

  return response.json();
};

export const createTrail = async (payload: CreateTrailPayload): Promise<Trail> => {
  const response = await fetch(`${API_BASE_URL}/api/trails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to create trail");
  }

  return response.json();
};

export const fetchTrailDetails = async (id: number): Promise<TrailDetails> => {
  const response = await fetch(`${API_BASE_URL}/api/trails/${id}`);

  if (!response.ok) {
    throw new Error(
      response.status === 404 ? "Trail not found" : "Failed to fetch trail details"
    );
  }

  return response.json();
};
