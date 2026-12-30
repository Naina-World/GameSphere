import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import communityRoutes from "./routes/communityRoutes.js";
import squadRoutes from "./routes/squadRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import ApiError from "./utils/ApiError.js";
import getAllowedOrigins from "./utils/origins.js";
import { apiLimiter, authLimiter, resetLimiter } from "./middleware/rateLimit.js";
import authRoutes from "./routes/authRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import path from "path";
import notificationRoutes from "./routes/notificationRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import reelRoutes from "./routes/reelRoutes.js";
import exploreRoutes from "./routes/exploreRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import sanitizeInput from "./middleware/sanitizeInput.js";

const app = express();

// Render and similar hosts sit behind one proxy; needed for correct rate limiting
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// cross-origin lets the React app display uploaded images
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowedOrigins = getAllowedOrigins();

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new ApiError(403, "Not allowed by CORS"));
  },
  credentials: true,
}));

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());
app.use(sanitizeInput);

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Game Sphere API is running" });
});
// Post/VITE_API/api/auth/register
app.use("/api", apiLimiter);
// Apply the stricter limiter only to credential and password endpoints.
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/password", authLimiter);
app.use(["/api/auth/forgot-password", "/api/auth/reset-password"], resetLimiter);
app.use("/api/admin/login", authLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/conversations", chatRoutes);
app.use("/api/squads", squadRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/communities", communityRoutes);
//GET/VITE_API/api/games/
app.use("/api/games", gameRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/reels", reelRoutes);
app.use("/api/explore", exploreRoutes);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
});

app.use(errorMiddleware);

export default app;
