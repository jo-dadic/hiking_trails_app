import { useEffect, useState } from "react";

import type { AuthUser } from "../types/auth";

export const AUTH_TOKEN_STORAGE_KEY = "hiking-trails-auth-token";
export const AUTH_USER_STORAGE_KEY = "hiking-trails-auth-user";
const AUTH_SESSION_EVENT = "hiking-trails-auth-session-changed";

const readStoredUser = (): AuthUser | null => {
  const storedValue = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);

  if (!storedValue) {
    return null;
  }

  try {
    return JSON.parse(storedValue) as AuthUser;
  } catch {
    return null;
  }
};

const notifySessionChange = () => {
  window.dispatchEvent(new Event(AUTH_SESSION_EVENT));
};

export const persistSession = (token: string, user: AuthUser) => {
  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  notifySessionChange();
};

export const clearSession = () => {
  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  notifySessionChange();
};

export const useAuthUser = () => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    readStoredUser()
  );

  useEffect(() => {
    const syncSession = () => {
      setCurrentUser(readStoredUser());
    };

    window.addEventListener("storage", syncSession);
    window.addEventListener(AUTH_SESSION_EVENT, syncSession);

    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener(AUTH_SESSION_EVENT, syncSession);
    };
  }, []);

  return currentUser;
};

export const getAuthToken = () => {
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
};
