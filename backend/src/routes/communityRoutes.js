import express from "express";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import * as c from "../controllers/communityController.js";

const router = express.Router();
router.use(protect);

router.get("/", c.listCommunities);
router.post("/", writeLimiter, c.createCommunity);
router.get("/:id", c.getCommunity);
router.post("/:id/join", c.joinCommunity);
router.delete("/:id/join", c.leaveCommunity);
router.get("/:id/members", c.getMembers);
router.post("/:id/members", writeLimiter, c.addMember);

export default router;
