const normalizeApiBaseUrl = (value?: string) => {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return "/api";
  }

  return trimmedValue.replace(/\/+$/, "");
};

export const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL
);

export const buildApiUrl = (path: string) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

export const readErrorMessage = async (
  response: Response,
  fallbackMessage: string
) => {
  const errorData = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;
  return errorData?.message ?? fallbackMessage;
};
