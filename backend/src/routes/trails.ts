import { Router } from "express";
import {
  createNewTrailController,
  createTrailCommentController,
  getAllTrailsController,
  getTrailByIdController,
} from "../controllers/trailsController";
import { requireAuth } from "../middleware/requireAuth";

const trailsRouter = Router();

trailsRouter.get("/", getAllTrailsController);

trailsRouter.get("/:id", getTrailByIdController);

trailsRouter.post("/:id/comments", requireAuth, createTrailCommentController);

trailsRouter.post("/", requireAuth, createNewTrailController);

export default trailsRouter;
