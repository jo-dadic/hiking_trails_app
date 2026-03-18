import bcrypt from "bcrypt";
import { Router } from "express";
import { signAuthToken } from "../auth";
import { pool } from "../db";

const authRouter = Router();
const SALT_ROUNDS = 10;

authRouter.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  const normalizedUsername = username?.trim();
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedUsername || !normalizedEmail || !password) {
    return res.status(400).json({
      message: "Username, email, and password are required",
    });
  }

  try {
    const existingUserResult = await pool.query(
      `
        SELECT id, username, email
        FROM users
        WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)
      `,
      [normalizedUsername, normalizedEmail]
    );

    if (existingUserResult.rowCount && existingUserResult.rowCount > 0) {
      const existingUser = existingUserResult.rows[0];
      const isUsernameTaken =
        existingUser.username.toLowerCase() === normalizedUsername.toLowerCase();

      return res.status(409).json({
        message: isUsernameTaken
          ? "Username is already registered"
          : "Email is already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `
        INSERT INTO users (username, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, username, email, created_at AS "createdAt"
      `,
      [normalizedUsername, normalizedEmail, passwordHash]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to register user:", error);
    return res.status(500).json({
      message: "Failed to register user",
    });
  }
});

authRouter.post("/login", async (req, res) => {
  const { identifier, email, username, password } = req.body;

  const resolvedIdentifier = identifier?.trim() || email?.trim() || username?.trim();

  if (!resolvedIdentifier || !password) {
    return res.status(400).json({
      message: "Identifier and password are required",
    });
  }

  try {
    const result = await pool.query(
      `
        SELECT id, username, email, password_hash
        FROM users
        WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
      `,
      [resolvedIdentifier]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        message: "User does not exist. Please register first.",
      });
    }

    const user = result.rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = signAuthToken({
      userId: user.id,
      username: user.username,
      email: user.email,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Failed to log in user:", error);
    return res.status(500).json({
      message: "Failed to log in user",
    });
  }
});

export default authRouter;
