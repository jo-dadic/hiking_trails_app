import { pool } from "../db";

export const getAllTrails = async ({
  difficulty,
  duration,
  distance,
}: GetTrailsFilters): Promise<Trail[] | null> => {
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

  const result = await pool.query(
    `
        SELECT
          t.id,
          t.name,
          t.location,
          t.distance_km AS "distanceKm",
          t.duration_minutes AS "durationMinutes",
          dl.label AS difficulty,
          u.username AS author,
          t.created_at AS "createdAt"
        FROM trails t
        JOIN difficulty_levels dl ON dl.id = t.difficulty_id
        LEFT JOIN users u ON u.id = t.user_id
        ${whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : ""}
        ORDER BY t.created_at DESC
    `,
    queryParams
  );

  return result.rows;
};

export const getTrailById = async (
  trailId: number
): Promise<TrailDetails | null> => {
  const trailResult = await pool.query(
    `
      SELECT
        t.id,
        t.name,
        t.location,
        t.distance_km AS "distanceKm",
        t.duration_minutes AS "durationMinutes",
        dl.label AS difficulty,
        u.username AS author,
        t.description,
        t.created_at AS "createdAt"
      FROM trails t
      JOIN difficulty_levels dl ON dl.id = t.difficulty_id
      LEFT JOIN users u ON u.id = t.user_id
      WHERE t.id = $1
    `,
    [trailId]
  );

  if (trailResult.rowCount === 0) {
    return null;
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

  const trail = trailResult.rows[0];

  return {
    ...trail,
    description: trail.description ?? "",
    comments: commentsResult.rows,
  };
};

export const createTrailComment = async ({
  trailId,
  userId,
  username,
  content,
}: CreateTrailCommentInput): Promise<TrailComment | null> => {
  const trailResult = await pool.query(
    `
      SELECT id
      FROM trails
      WHERE id = $1
    `,
    [trailId]
  );

  if (trailResult.rowCount === 0) {
    return null;
  }

  const result = await pool.query(
    `
      INSERT INTO comments (user_id, trail_id, content)
      VALUES ($1, $2, $3)
      RETURNING id, content, created_at AS "createdAt"
    `,
    [userId, trailId, content]
  );

  return {
    ...result.rows[0],
    author: username,
  };
};
