import type { Trail } from "../types/trail";

const API_BASE_URL = "http://localhost:5000";

export const fetchTrails = async (): Promise<Trail[]> => {
  const response = await fetch(`${API_BASE_URL}/api/trails`);

  if (!response.ok) {
    throw new Error("Failed to fetch trails");
  }

  return response.json();
};
