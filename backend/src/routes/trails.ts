import { Router } from "express";
import { pool } from "../db";

const trailsRouter = Router();

trailsRouter.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.name,
        t.location,
        t.distance_km,
        t.duration_minutes,
        dl.label AS difficulty,
        t.created_at
      FROM trails t
      JOIN difficulty_levels dl ON dl.id = t.difficulty_id
      ORDER BY t.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch trails:", error);
    res.status(500).json({
      message: "Failed to fetch trails",
    });
  }
});

trailsRouter.post("/", async (req, res) => {
  const {
    user_id,
    name,
    location,
    difficulty_id,
    distance_km,
    duration_minutes,
    description,
  } = req.body;

  if (
    !name ||
    !location ||
    !difficulty_id ||
    distance_km === undefined ||
    duration_minutes === undefined
  ) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }

  try {
    const result = await pool.query(
      `
        INSERT INTO trails (
          user_id,
          name,
          location,
          difficulty_id,
          distance_km,
          duration_minutes,
          description
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, user_id, name, location, difficulty_id, distance_km, duration_minutes, description, created_at
      `,
      [
        user_id ?? null,
        name,
        location,
        difficulty_id,
        distance_km,
        duration_minutes,
        description ?? null,
      ]
    );

    const newTrail = result.rows[0];

    const difficultyResult = await pool.query(
      "SELECT label FROM difficulty_levels WHERE id = $1",
      [newTrail.difficulty_id]
    );

    res.status(201).json({
      id: newTrail.id,
      name: newTrail.name,
      location: newTrail.location,
      distance_km: newTrail.distance_km,
      duration_minutes: newTrail.duration_minutes,
      difficulty: difficultyResult.rows[0]?.label ?? null,
      created_at: newTrail.created_at,
    });
  } catch (error) {
    console.error("Failed to create trail:", error);
    res.status(500).json({
      message: "Failed to create trail",
    });
  }
});

export default trailsRouter;
