import type { Trail, TrailDetails } from "../types/trail";

const API_BASE_URL = "http://localhost:5000";

export const fetchTrails = async (): Promise<Trail[]> => {
  const response = await fetch(`${API_BASE_URL}/api/trails`);

  if (!response.ok) {
    throw new Error("Failed to fetch trails");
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
