import jwt from "jsonwebtoken";

export interface AuthTokenPayload {
  userId: number;
  username: string;
  email: string;
}

export const JWT_EXPIRES_IN = "7d";
export const JWT_SECRET = process.env.JWT_SECRET || "development-jwt-secret";

export const signAuthToken = (payload: AuthTokenPayload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyAuthToken = (token: string): AuthTokenPayload => {
  return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
};
