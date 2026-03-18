import type { AuthUser, DifficultyLevel, Trail, TrailDetails } from "../types/trail";
import { getAuthToken } from "../auth/session";

const API_BASE_URL = "http://localhost:5000";

export interface CreateTrailPayload {
  name: string;
  location: string;
  difficultyId: number;
  distanceKm: number;
  durationMinutes: number;
  description?: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface CreateCommentPayload {
  trailId: number;
  content: string;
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
    const errorData = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errorData?.message ?? "Failed to create trail");
  }

  return response.json();
};

export const registerUser = async (payload: RegisterPayload): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errorData?.message ?? "Failed to register user");
  }

  return response.json();
};

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errorData?.message ?? "Failed to log in user");
  }

  return response.json();
};

export const createComment = async (
  payload: CreateCommentPayload
): Promise<{ id: number; author: string; content: string; createdAt: string }> => {
  const authToken = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/api/trails/${payload.trailId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify({ content: payload.content }),
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errorData?.message ?? "Failed to create comment");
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
