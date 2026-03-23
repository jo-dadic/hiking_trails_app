import { Request, Response } from "express";
import { loginUser, registerUser } from "../services/authService";

export const registerController = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  const normalizedUsername = typeof username === "string" ? username.trim() : "";
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedUsername || !normalizedEmail || !password) {
    return res.status(400).json({
      message: "Username, email, and password are required",
    });
  }

  try {
    const result = await registerUser({
      username: normalizedUsername,
      email: normalizedEmail,
      password,
    });

    switch (result.status) {
      case "username_taken":
        return res.status(409).json({
          message: "Username is already registered",
        });
      case "email_taken":
        return res.status(409).json({
          message: "Email is already registered",
        });
      case "created":
        return res.status(201).json(result.user);
    }
  } catch (error) {
    console.error("Failed to register user:", error);
    return res.status(500).json({
      message: "Failed to register user",
    });
  }
};

export const loginController = async (req: Request, res: Response) => {
  const { identifier, email, username, password } = req.body;

  const resolvedIdentifier =
    (typeof identifier === "string" ? identifier.trim() : "") ||
    (typeof email === "string" ? email.trim() : "") ||
    (typeof username === "string" ? username.trim() : "");

  if (!resolvedIdentifier || !password) {
    return res.status(400).json({
      message: "Identifier and password are required",
    });
  }

  try {
    const result = await loginUser({
      identifier: resolvedIdentifier,
      password,
    });

    switch (result.status) {
      case "user_not_found":
        return res.status(401).json({
          message: "User does not exist. Please register first.",
        });
      case "invalid_credentials":
        return res.status(401).json({
          message: "Invalid credentials",
        });
      case "authenticated":
        return res.json(result.session);
    }
  } catch (error) {
    console.error("Failed to log in user:", error);
    return res.status(500).json({
      message: "Failed to log in user",
    });
  }
};
