import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import deleteAccount from "../utils/deleteAccount.js";
import { disconnectUser } from "../socket.js";
import { wrap } from "../utils/http.js";

const isProduction = process.env.NODE_ENV === "production";

// DELETE /api/users/me  { password }
export const deleteMyAccount = wrap(async (req, res) => {
  if (req.user.role === "admin") throw new ApiError(403, "Admin accounts cannot be deleted here");
  const { password } = req.body || {};
  if (typeof password !== "string" || !password) throw new ApiError(400, "Enter your password");

  // The account comes from the login token, never from the request
  const user = await User.findById(req.user._id).select("+passwordHash");
  // 400, not 401: the person is still signed in
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new ApiError(400, "Password is wrong");

  await deleteAccount(user);
  disconnectUser(user._id);
  res.clearCookie("token", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "none" : "lax", path: "/" });
  res.json({ success: true, message: "Your account has been deleted" });
});
