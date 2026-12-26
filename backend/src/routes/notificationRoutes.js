import express from "express";
import protect from "../middleware/authMiddleware.js";
import * as c from "../controllers/notificationController.js";

const router = express.Router();
router.use(protect);
router.get("/", c.list);
router.get("/unread-count", c.unreadCount);
router.post("/read", c.markAllRead);
router.post("/:id/read", c.markRead);

export default router;
