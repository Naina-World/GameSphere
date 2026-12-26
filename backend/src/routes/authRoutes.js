import express from "express";
import { register, login, getMe, logout, changePassword } from "../controllers/authController.js";
import { validateRegister, validateLogin } from "../validators/authValidator.js";
import { forgotPassword, resetPassword } from "../controllers/passwordController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", protect, getMe);
router.post("/logout", logout);
router.put("/password", protect, changePassword);

export default router;
