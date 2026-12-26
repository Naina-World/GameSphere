import { loginUser } from "../services/authService.js";
import generateToken from "../utils/generateToken.js";
import ApiError from "../utils/ApiError.js";

const isProduction = process.env.NODE_ENV === "production";

export const adminLogin = async (req, res, next) => {
  try {
    const user = await loginUser(req.body || {});
    if (user.role !== "admin") throw new ApiError(403, "This account does not have administrator access");
    const token = generateToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ success: true, message: "Admin signed in", user: {
      id: user._id, name: user.name, username: user.username, email: user.email,
      avatar: user.avatar, bio: user.bio, games: user.games, role: user.role,
    } });
  } catch (error) { next(error); }
};
