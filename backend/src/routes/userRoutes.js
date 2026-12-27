import express from "express";
import protect from "../middleware/authMiddleware.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { deleteMyAccount } from "../controllers/accountController.js";
import { handleAvatarUpload } from "../middleware/uploadMiddleware.js";
import {
  getUser,
  searchPlayers,
  updateUser,
  updateAvatar,
  followUser,
  unfollowUser,
  suggestPlayers,
  getFollowers,
  getFollowing,
  getFollowRequests,
  answerFollowRequest,
} from "../controllers/userController.js";

const router = express.Router();

router.delete("/me", protect, writeLimiter, deleteMyAccount);

router.get("/", protect, searchPlayers);
router.get("/suggestions", protect, suggestPlayers); // must stay above "/:id"
router.get("/requests", protect, getFollowRequests);
router.put("/requests/:userId", protect, answerFollowRequest);
router.get("/:id/followers", protect, getFollowers);
router.get("/:id/following", protect, getFollowing);
router.get("/:id", protect, getUser);
router.put("/:id", protect, updateUser);
router.put("/:id/avatar", protect, handleAvatarUpload, updateAvatar);
router.post("/:id/follow", protect, followUser);
router.delete("/:id/follow", protect, unfollowUser);

export default router;