import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const headerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;
    const token = headerToken || req.cookies?.token;

    if (!token) throw new ApiError(401, "Please sign in to access this resource");

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    const user = await User.findById(decoded.id);

    if (!user) throw new ApiError(401, "User belonging to this token no longer exists");
    if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt / 1000)) {
      throw new ApiError(401, "Your password was changed. Please sign in again");
    }
    if (user.isBanned && user.role !== "admin") throw new ApiError(403, "Your account has been suspended. Contact support if you believe this is a mistake.");

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new ApiError(401, "Invalid or expired token. Please sign in again"));
    }
    next(error);
  }
};

export default protect;
