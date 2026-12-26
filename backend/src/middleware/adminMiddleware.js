import ApiError from "../utils/ApiError.js";

// Must always run after protect, which attaches the database user to req.user.
const adminMiddleware = (req, res, next) => {
  if (!req.user) return next(new ApiError(401, "Please sign in to continue"));
  if (req.user.role !== "admin") return next(new ApiError(403, "Administrator access required"));
  next();
};

export default adminMiddleware;
