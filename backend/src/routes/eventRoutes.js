import express from "express";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/eventController.js";

const router = express.Router();
router.use(protect);
router.get("/", c.listEvents);
router.post("/", writeLimiter, c.createEvent);
router.post("/:id/register", c.register);
router.delete("/:id/register", c.unregister);
router.delete("/:id", c.deleteEvent);

export default router;
