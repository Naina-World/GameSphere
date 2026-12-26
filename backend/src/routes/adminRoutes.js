import express from "express";
import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import * as admin from "../controllers/adminController.js";
import { adminLogin } from "../controllers/adminAuthController.js";
import { validateLogin } from "../validators/authValidator.js";

const router = express.Router();
// Rate limiting for this route is applied once, in app.js
router.post("/login", validateLogin, adminLogin);
router.use(protect, adminMiddleware);
router.get("/overview", admin.overview);
router.get("/users", admin.listUsers);
router.patch("/users/:id/ban", admin.setUserBan);
router.get("/posts", admin.listPosts);
router.delete("/posts/:id", admin.deletePost);
router.get("/reports", admin.listReports);
router.patch("/reports/:id/resolve", admin.resolveReport);
router.get("/communities", admin.listCommunities);
router.get("/games", admin.listGames);
router.get("/events", admin.listEvents);
export default router;
