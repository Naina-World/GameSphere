import express from "express";
import protect from "../middleware/authMiddleware.js";
import { handlePostImage } from "../middleware/uploadMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/postController.js";

const router = express.Router();
router.use(protect);

router.get("/", c.getFeed);
router.get("/saved", c.getSaved);
router.post("/", writeLimiter, handlePostImage, c.createPost);
router.delete("/:id", c.deletePost);
router.post("/:id/like", c.toggleLike);
router.post("/:id/save", c.toggleSave);
router.get("/:id/likes", c.getLikes);
router.post("/:id/vote", c.votePoll);
router.get("/:id/comments", c.getComments);
router.post("/:id/comments", writeLimiter, c.addComment);
router.delete("/:id/comments/:commentId", c.deleteComment);

export default router;
