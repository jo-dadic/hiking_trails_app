import { getAuthToken } from "../auth/session";
import { API_BASE_URL, readErrorMessage } from "./client";

export interface CreateCommentPayload {
  trailId: number;
  content: string;
}

export const createComment = async (
  payload: CreateCommentPayload
): Promise<{
  id: number;
  author: string;
  content: string;
  createdAt: string;
}> => {
  const authToken = getAuthToken();

  const response = await fetch(
    `${API_BASE_URL}/api/trails/${payload.trailId}/comments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ content: payload.content }),
    }
  );

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, "Failed to create comment")
    );
  }

  return response.json();
};
