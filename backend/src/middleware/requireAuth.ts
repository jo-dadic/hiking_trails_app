import type { NextFunction, Request, Response } from "express";
import { verifyAuthToken } from "../auth";

export interface AuthenticatedRequest extends Request {
  authUser?: {
    userId: number;
    username: string;
    email: string;
  };
}

export const requireAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authorization token is required",
    });
  }

  const token = authorizationHeader.slice("Bearer ".length).trim();

  try {
    const payload = verifyAuthToken(token);
    req.authUser = payload;
    return next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
