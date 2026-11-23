import bcrypt from "bcrypt";
import { signAuthToken } from "../auth";
import { pool } from "../db";
import {
  type LoginUserInput,
  type LoginUserResult,
  type RegisterUserInput,
  type RegisterUserResult,
} from "../types/auth";

const SALT_ROUNDS = 10;

export const registerUser = async ({
  username,
  email,
  password,
}: RegisterUserInput): Promise<RegisterUserResult> => {
  const existingUserResult = await pool.query(
    `
      SELECT id, username, email
      FROM users
      WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)
    `,
    [username, email]
  );

  if (existingUserResult.rowCount && existingUserResult.rowCount > 0) {
    const existingUser = existingUserResult.rows[0];
    const isUsernameTaken = existingUser.username.toLowerCase() === username.toLowerCase();

    return {
      status: isUsernameTaken ? "username_taken" : "email_taken",
    };
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query(
    `
      INSERT INTO users (username, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, username, email, created_at AS "createdAt"
    `,
    [username, email, passwordHash]
  );

  return {
    status: "created",
    user: result.rows[0],
  };
};

export const loginUser = async ({
  identifier,
  password,
}: LoginUserInput): Promise<LoginUserResult> => {
  const result = await pool.query(
    `
      SELECT id, username, email, password_hash, created_at AS "createdAt"
      FROM users
      WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
    `,
    [identifier]
  );

  if (result.rowCount === 0) {
    return {
      status: "user_not_found",
    };
  }

  const user = result.rows[0];
  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    return {
      status: "invalid_credentials",
    };
  }

  const token = signAuthToken({
    userId: user.id,
    username: user.username,
    email: user.email,
  });

  return {
    status: "authenticated",
    session: {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    },
  };
};
