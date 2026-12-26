import express from "express";
import { rateLimit } from "express-rate-limit";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/chatController.js";

const router = express.Router();
router.use(protect);

// Counted per user, not per IP address
const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  keyGenerator: (req) => String(req.user._id),
  message: { success: false, message: "You are sending messages too fast" },
});

router.get("/", c.listChats);
router.post("/", writeLimiter, c.createChat);
router.get("/:id/messages", c.listMessages);
router.post("/:id/messages", messageLimiter, c.sendMessage);
router.post("/:id/read", c.markRead);
router.delete("/:id/members/me", c.leaveGroup);

export default router;
