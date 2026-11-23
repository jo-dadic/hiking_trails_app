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
          t.distance_km::double precision AS "distanceKm",
          t.duration_minutes AS "durationMinutes",
          dl.label AS difficulty,
        t.difficulty_id AS "difficultyId",
        t.elevation_gain_meters AS "elevationGainMeters",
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
        t.distance_km::double precision AS "distanceKm",
        t.duration_minutes AS "durationMinutes",
        dl.label AS difficulty,
          t.difficulty_id AS "difficultyId",
          t.elevation_gain_meters AS "elevationGainMeters",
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
    description: trail.description,
    comments: commentsResult.rows,
  };
};

export const createTrailComment = async ({
  trailId,
  userId,
  username,
  content,
}: NewCommentRequest): Promise<TrailComment | null> => {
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

export const createNewTrail = async ({
  difficultyId,
  elevationGainMeters,
  distanceKm,
  description,
  durationMinutes,
  location,
  trailName,
  userId,
  username,
}: NewTrailRequest): Promise<Trail | null> => {
  const difficultyResult = await pool.query(
    `
        SELECT id, label
        FROM difficulty_levels
        WHERE id = $1
      `,
    [difficultyId]
  );

  if (difficultyResult.rowCount === 0) {
    return null;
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
          description,
          elevation_gain_meters
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, user_id, name, location, difficulty_id, distance_km::double precision AS distance_km, duration_minutes, description, elevation_gain_meters, created_at
      `,
    [
      userId,
      trailName,
      location,
      difficultyId,
      distanceKm,
      durationMinutes,
      description ?? null,
      elevationGainMeters,
    ]
  );

  const newTrail = result.rows[0];

  return {
    id: newTrail.id,
    name: newTrail.name,
    location: newTrail.location,
    distanceKm: newTrail.distance_km,
    durationMinutes: newTrail.duration_minutes,
    difficulty: difficultyResult.rows[0].label,
    difficultyId: newTrail.difficulty_id,
    elevationGainMeters: newTrail.elevation_gain_meters,
    author: username,
    createdAt: newTrail.created_at,
  };
};
