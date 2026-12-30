import express from "express";
import protect from "../middleware/authMiddleware.js";
import { handleReelVideo } from "../middleware/uploadMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/reelController.js";

const router = express.Router();
router.use(protect);
router.get("/", c.listReels);
router.post("/", writeLimiter, handleReelVideo, c.createReel);
router.delete("/:id", c.deleteReel);

export default router;
