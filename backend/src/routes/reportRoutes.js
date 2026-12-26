import express from "express";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { createReport } from "../controllers/reportController.js";
const router = express.Router();
router.use(protect);
router.post("/", writeLimiter, createReport);
export default router;
