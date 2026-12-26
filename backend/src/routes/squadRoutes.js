import express from "express";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/squadController.js";

const router = express.Router();
router.use(protect);
router.get("/", c.listSquads);
router.get("/suggestions", c.suggestSquads);
router.post("/", writeLimiter, c.createSquad);
router.post("/:id/requests", writeLimiter, c.requestJoin);
router.put("/:id/requests/:userId", c.answerRequest);
router.delete("/:id", c.deleteSquad);

export default router;
