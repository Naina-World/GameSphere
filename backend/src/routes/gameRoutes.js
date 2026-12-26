import express from "express";
import Game from "../models/Game.js";
import protect from "../middleware/authMiddleware.js";
import ApiError from "../utils/ApiError.js";
import { pagination, pageResult } from "../utils/pagination.js";

const router = express.Router();

// Public list used by registration to retrieve real MongoDB Game IDs.
router.get("/", async (req, res, next) => {
  try {
    const filter = { isActive: true };
    const { page, limit, skip } = pagination(req.query, { limit: 100, maxLimit: 100 });
    const [games, total] = await Promise.all([
      Game.find(filter).select("_id name slug genre platforms cover").sort({ name: 1 }).skip(skip).limit(limit),
      Game.countDocuments(filter),
    ]);
    res.status(200).json(pageResult(games, total, page, limit, "games"));
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", protect, async (req, res, next) => {
  try {
    const game = await Game.findOne({ slug: String(req.params.slug).toLowerCase(), isActive: true });
    if (!game) throw new ApiError(404, "Game not found");
    res.status(200).json({ success: true, game });
  } catch (error) {
    next(error);
  }
});

export default router;
