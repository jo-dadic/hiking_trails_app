export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const readErrorMessage = async (
  response: Response,
  fallbackMessage: string
) => {
  const errorData = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;
  return errorData?.message ?? fallbackMessage;
};
