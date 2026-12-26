import express from "express";
import protect from "../middleware/authMiddleware.js";
import { explore } from "../controllers/exploreController.js";

const router = express.Router();
router.get("/", protect, explore);

export default router;
