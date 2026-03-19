import { Router } from "express";
import { pool } from "../db";
import { requireAuth, type AuthenticatedRequest } from "../middleware/requireAuth";
import { getAllTrailsController, getTrailByIdController } from "../controllers/trailsController";

const trailsRouter = Router();

trailsRouter.get("/", getAllTrailsController);

trailsRouter.get("/:id", getTrailByIdController);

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
  const resolvedDifficultyId = difficultyId ?? difficulty_id;
  const resolvedDistanceKm = distanceKm ?? distance_km;
  const resolvedDurationMinutes = durationMinutes ?? duration_minutes;
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const hasValidDistanceKm =
    typeof resolvedDistanceKm === "number" &&
    Number.isFinite(resolvedDistanceKm) &&
    resolvedDistanceKm > 0;
  const hasValidDurationMinutes =
    typeof resolvedDurationMinutes === "number" &&
    Number.isFinite(resolvedDurationMinutes) &&
    resolvedDurationMinutes > 0;

  if (
    !normalizedName ||
    !location ||
    !resolvedDifficultyId ||
    resolvedDistanceKm === undefined ||
    resolvedDurationMinutes === undefined
  ) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }

  if (!hasValidDistanceKm || !hasValidDurationMinutes) {
    return res.status(400).json({
      message: "Distance and duration must be positive numbers",
    });
  }

  try {
    const difficultyResult = await pool.query(
      `
        SELECT id, label
        FROM difficulty_levels
        WHERE id = $1
      `,
      [resolvedDifficultyId]
    );

    if (difficultyResult.rowCount === 0) {
      return res.status(400).json({
        message: "Invalid difficulty id",
      });
    }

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
        resolvedUserId,
        normalizedName,
        location,
        resolvedDifficultyId,
        resolvedDistanceKm,
        resolvedDurationMinutes,
        description ?? null,
      ]
    );

    const newTrail = result.rows[0];

    res.status(201).json({
      id: newTrail.id,
      name: newTrail.name,
      location: newTrail.location,
      distanceKm: newTrail.distance_km,
      durationMinutes: newTrail.duration_minutes,
      difficulty: difficultyResult.rows[0]?.label ?? null,
      author: req.authUser?.username ?? null,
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
