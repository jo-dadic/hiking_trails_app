import { Request, Response } from "express";
import {
  getAllTrails,
  getTrailById,
  createTrailComment,
} from "../services/trailsService";
import { AuthenticatedRequest } from "../middleware/requireAuth";

export const getAllTrailsController = async (req: Request, res: Response) => {
  const difficulty =
    typeof req.query.difficulty === "string" ? req.query.difficulty : undefined;
  const duration =
    typeof req.query.duration === "string" ? req.query.duration : undefined;
  const distance =
    typeof req.query.distance === "string" ? req.query.distance : undefined;

  try {
    const trails = await getAllTrails({ difficulty, distance, duration });

    return res.json(trails);
  } catch (error) {
    console.error("Failed to fetch trails:", error);
    res.status(500).json({
      message: "Failed to fetch trails",
    });
  }
};

export const getTrailByIdController = async (req: Request, res: Response) => {
  const trailId = Number(req.params.id);

  if (!Number.isInteger(trailId) || trailId <= 0) {
    return res.status(400).json({
      message: "Invalid trail id",
    });
  }

  try {
    const trail = await getTrailById(trailId);
    if (!trail) {
      return res.status(404).json({
        message: "Trail not found",
      });
    }

    return res.json(trail);
  } catch (error) {
    console.error("Failed to fetch trail details:", error);
    return res.status(500).json({
      message: "Failed to fetch trail details",
    });
  }
};

export const createTrailCommentController = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const trailId = Number(req.params.id);
  const content =
    typeof req.body.content === "string" ? req.body.content.trim() : "";
  const userId = req.authUser?.userId;
  const username = req.authUser?.username;

  if (!Number.isInteger(trailId) || trailId <= 0) {
    return res.status(400).json({
      message: "Invalid trail id",
    });
  }

  if (!content) {
    return res.status(400).json({
      message: "Comment content is required",
    });
  }

  if (!userId || !username) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  try {
    const result = await createTrailComment({
      content,
      trailId,
      userId,
      username,
    });

    if (!result) {
      return res.status(404).json({
        message: "Trail not found",
      });
    }

    return res.status(201).json(result);
  } catch (error) {
    console.error("Failed to create comment:", error);

    return res.status(500).json({
      message: "Failed to create comment",
    });
  }
};
