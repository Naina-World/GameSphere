import { registerUser, loginUser } from "../services/authService.js";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

const isProduction = process.env.NODE_ENV === "production";

const sendAuthResponse = (res, statusCode, message, user) => {
  const token = generateToken(user._id);

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/", // Make the cookie available to /api/auth and /api/users routes.
    maxAge: 7 * 24 * 60 * 60 * 1000, // Match the JWT expiry.
  });

  res.status(statusCode).json({
    success: true,
    message,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      games: user.games,
      role: user.role,
      isPrivate: user.isPrivate,
    },
  });
};

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    sendAuthResponse(res, 201, "Account created successfully", user);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const user = await loginUser(req.body);
    sendAuthResponse(res, 200, "Logged in successfully", user);
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  const user = req.user;
  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      games: user.games,
      role: user.role,
      isPrivate: user.isPrivate,
    },
  });
};


export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/", // Must match the path used when the cookie was created.
  });
  res.status(200).json({ success: true, message: "Logged out" });
};

// PUT /api/auth/password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== "string" || !currentPassword) throw new ApiError(400, "Enter your current password");
    if (typeof newPassword !== "string" || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
      throw new ApiError(400, "New password must be 8-72 characters");
    }
    const user = await User.findById(req.user._id).select("+passwordHash");
    // 400, not 401: the person is still signed in
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, "Current password is wrong");
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save({ validateModifiedOnly: true });
    res.status(200).json({ success: true, message: "Password changed" });
  } catch (error) {
    next(error);
  }
};
