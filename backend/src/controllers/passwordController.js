import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import sendMail from "../utils/sendMail.js";
import allowedOrigins from "../utils/origins.js";
import { wrap } from "../utils/http.js";

const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

// POST /api/auth/forgot-password  { email }
export const forgotPassword = wrap(async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
    throw new ApiError(400, "Please enter a valid email");
  }
  const token = crypto.randomBytes(32).toString("hex");
  const user = await User.findOneAndUpdate(
    { email: email.trim().toLowerCase() },
    { resetTokenHash: hash(token), resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000) },
    { returnDocument: "after" }
  );
  if (user) {
    // Not awaited, so the response time does not show whether the account exists
    sendMail({
      to: user.email,
      subject: "Reset your Game Sphere password",
      text: `Open this link within 30 minutes to set a new password:\n\n${allowedOrigins()[0]}/reset-password/${token}\n\nIf you did not ask for this, ignore this email.`,
    }).catch((error) => console.error("Reset email failed:", error.message));
  }
  res.json({ success: true, message: "If that email has an account, a reset link is on its way" });
});

// POST /api/auth/reset-password  { token, password }
export const resetPassword = wrap(async (req, res) => {
  const { token, password } = req.body || {};
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new ApiError(400, "Password must be 8-72 characters");
  }
  const invalid = new ApiError(400, "This reset link is invalid or has expired");
  if (typeof token !== "string" || !token) throw invalid;
  const passwordHash = await bcrypt.hash(password, 12);
  // One atomic update, so a link works only once
  const user = await User.findOneAndUpdate(
    { resetTokenHash: hash(token), resetTokenExpires: { $gt: new Date() } },
    { $set: { passwordHash, passwordChangedAt: new Date() }, $unset: { resetTokenHash: 1, resetTokenExpires: 1 } },
    { returnDocument: "after" }
  );
  if (!user) throw invalid;
  res.json({ success: true, message: "Password updated. Please sign in" });
});
