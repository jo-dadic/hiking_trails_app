import { getAuthToken } from "../auth/session";
import type { DifficultyLevel, Trail, TrailDetails } from "../types/trail";
import { API_BASE_URL, readErrorMessage } from "./client";

export interface CreateTrailPayload {
  name: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description?: string;
}

export interface TrailFilters {
  difficulty?: string;
  duration?: "short" | "medium" | "long";
  distance?: "short" | "medium" | "long";
}

export const fetchTrails = async (
  filters: TrailFilters = {}
): Promise<Trail[]> => {
  const searchParams = new URLSearchParams();

  if (filters.difficulty) {
    searchParams.set("difficulty", filters.difficulty);
  }

  if (filters.duration) {
    searchParams.set("duration", filters.duration);
  }

  if (filters.distance) {
    searchParams.set("distance", filters.distance);
  }

  const queryString = searchParams.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/trails${queryString ? `?${queryString}` : ""}`
  );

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

export const createTrail = async (
  payload: CreateTrailPayload
): Promise<Trail> => {
  const authToken = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/api/trails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Failed to create trail"));
  }

  return response.json();
};

export const fetchTrailDetails = async (id: number): Promise<TrailDetails> => {
  const response = await fetch(`${API_BASE_URL}/api/trails/${id}`);

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Trail not found"
        : "Failed to fetch trail details"
    );
  }

  return response.json();
};
