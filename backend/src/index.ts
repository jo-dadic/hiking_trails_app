import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db";
import authRouter from "./routes/auth";
import difficultyLevelsRouter from "./routes/difficultyLevels";
import trailsRouter from "./routes/trails";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/difficulty-levels", difficultyLevelsRouter);
app.use("/api/trails", trailsRouter);

app.get("/", (_req, res) => {
  res.json({ message: "Backend radi" });
});

app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "Database connection successful",
      currentTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server radi na portu ${PORT}`);
});
