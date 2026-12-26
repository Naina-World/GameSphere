import express from "express";
import protect from "../middleware/authMiddleware.js";
import { handleStoryImage } from "../middleware/uploadMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/storyController.js";

const router = express.Router();
router.use(protect);
router.get("/", c.listStories);
router.post("/", writeLimiter, handleStoryImage, c.createStory);
router.delete("/:id", c.deleteStory);

export default router;
