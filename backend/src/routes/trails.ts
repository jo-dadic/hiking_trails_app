import { Router } from "express";
import { pool } from "../db";
import { requireAuth, type AuthenticatedRequest } from "../middleware/requireAuth";

const trailsRouter = Router();

trailsRouter.get("/", async (req, res) => {
  const difficulty = typeof req.query.difficulty === "string" ? req.query.difficulty : undefined;
  const duration = typeof req.query.duration === "string" ? req.query.duration : undefined;
  const distance = typeof req.query.distance === "string" ? req.query.distance : undefined;

  const durationClauses: Record<string, string> = {
    short: "t.duration_minutes <= 60",
    medium: "t.duration_minutes > 60 AND t.duration_minutes <= 150",
    long: "t.duration_minutes > 150",
  };

  const distanceClauses: Record<string, string> = {
    short: "t.distance_km <= 5",
    medium: "t.distance_km > 5 AND t.distance_km <= 15",
    long: "t.distance_km > 15",
  };

  const whereClauses: string[] = [];
  const queryParams: Array<string> = [];

  if (difficulty) {
    queryParams.push(difficulty.toLowerCase());
    whereClauses.push(`LOWER(dl.code) = $${queryParams.length}`);
  }

  if (duration && durationClauses[duration]) {
    whereClauses.push(durationClauses[duration]);
  }

  if (distance && distanceClauses[distance]) {
    whereClauses.push(distanceClauses[distance]);
  }

  try {
    const result = await pool.query(
      `
      SELECT
        t.id,
        t.name,
        t.location,
        t.distance_km AS "distanceKm",
        t.duration_minutes AS "durationMinutes",
        dl.label AS difficulty,
        t.created_at AS "createdAt"
      FROM trails t
      JOIN difficulty_levels dl ON dl.id = t.difficulty_id
      ${whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : ""}
      ORDER BY t.created_at DESC
    `,
      queryParams
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch trails:", error);
    res.status(500).json({
      message: "Failed to fetch trails",
    });
  }
});

trailsRouter.get("/:id", async (req, res) => {
  const trailId = Number(req.params.id);

  if (!Number.isInteger(trailId) || trailId <= 0) {
    return res.status(400).json({
      message: "Invalid trail id",
    });
  }

  try {
    const trailResult = await pool.query(
      `
        SELECT
          t.id,
          t.name,
          t.location,
          t.distance_km AS "distanceKm",
          t.duration_minutes AS "durationMinutes",
          dl.label AS difficulty,
          t.author,
          t.description,
          t.created_at AS "createdAt"
        FROM trails t
        JOIN difficulty_levels dl ON dl.id = t.difficulty_id
        WHERE t.id = $1
      `,
      [trailId]
    );

    if (trailResult.rowCount === 0) {
      return res.status(404).json({
        message: "Trail not found",
      });
    }

    const commentsResult = await pool.query(
      `
        SELECT
          c.id,
          u.username AS author,
          c.content,
          c.created_at AS "createdAt"
        FROM comments c
        JOIN users u ON u.id = c.user_id
        WHERE c.trail_id = $1
        ORDER BY c.created_at DESC
      `,
      [trailId]
    );

    res.json({
      ...trailResult.rows[0],
      description: trailResult.rows[0].description ?? "",
      comments: commentsResult.rows,
    });
  } catch (error) {
    console.error("Failed to fetch trail details:", error);
    res.status(500).json({
      message: "Failed to fetch trail details",
    });
  }
});

trailsRouter.post(
  "/:id/comments",
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    const trailId = Number(req.params.id);
    const { content } = req.body;
    const resolvedUserId = req.authUser?.userId ?? null;
    const resolvedAuthor = req.authUser?.username ?? null;
    const normalizedContent = content?.trim();

    if (!Number.isInteger(trailId) || trailId <= 0) {
      return res.status(400).json({
        message: "Invalid trail id",
      });
    }

    if (!normalizedContent) {
      return res.status(400).json({
        message: "Comment content is required",
      });
    }

    try {
      const trailResult = await pool.query(
        `
          SELECT id
          FROM trails
          WHERE id = $1
        `,
        [trailId]
      );

      if (trailResult.rowCount === 0) {
        return res.status(404).json({
          message: "Trail not found",
        });
      }

      const result = await pool.query(
        `
          INSERT INTO comments (user_id, trail_id, content)
          VALUES ($1, $2, $3)
          RETURNING id, content, created_at AS "createdAt"
        `,
        [resolvedUserId, trailId, normalizedContent]
      );

      return res.status(201).json({
        ...result.rows[0],
        author: resolvedAuthor,
      });
    } catch (error) {
      console.error("Failed to create comment:", error);
      return res.status(500).json({
        message: "Failed to create comment",
      });
    }
  }
);

trailsRouter.post("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const {
    name,
    location,
    difficultyId,
    difficulty_id,
    distanceKm,
    distance_km,
    durationMinutes,
    duration_minutes,
    description,
  } = req.body;

  const resolvedUserId = req.authUser?.userId ?? null;
  const resolvedAuthor = req.authUser?.username ?? null;
  const resolvedDifficultyId = difficultyId ?? difficulty_id;
  const resolvedDistanceKm = distanceKm ?? distance_km;
  const resolvedDurationMinutes = durationMinutes ?? duration_minutes;

  if (
    !name ||
    !location ||
    !resolvedDifficultyId ||
    resolvedDistanceKm === undefined ||
    resolvedDurationMinutes === undefined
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
          author,
          name,
          location,
          difficulty_id,
          distance_km,
          duration_minutes,
          description
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, user_id, author, name, location, difficulty_id, distance_km, duration_minutes, description, created_at
      `,
      [
        resolvedUserId,
        resolvedAuthor,
        name,
        location,
        resolvedDifficultyId,
        resolvedDistanceKm,
        resolvedDurationMinutes,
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
      distanceKm: newTrail.distance_km,
      durationMinutes: newTrail.duration_minutes,
      difficulty: difficultyResult.rows[0]?.label ?? null,
      author: newTrail.author,
      createdAt: newTrail.created_at,
    });
  } catch (error) {
    console.error("Failed to create trail:", error);
    res.status(500).json({
      message: "Failed to create trail",
    });
  }
});

export default trailsRouter;
