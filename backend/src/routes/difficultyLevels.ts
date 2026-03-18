import { Router } from "express";
import { pool } from "../db";

const difficultyLevelsRouter = Router();

difficultyLevelsRouter.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        code,
        label
      FROM difficulty_levels
      ORDER BY id ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch difficulty levels:", error);
    res.status(500).json({
      message: "Failed to fetch difficulty levels",
    });
  }
});

export default difficultyLevelsRouter;
