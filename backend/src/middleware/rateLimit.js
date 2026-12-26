import { rateLimit } from "express-rate-limit";

const limiter = (limit, minutes, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." },
    ...extra,
  });

export const authLimiter = limiter(10, 15, { skipSuccessfulRequests: true });
// Counts successful requests too, so nobody can flood an inbox
export const resetLimiter = limiter(10, 15);
export const apiLimiter = limiter(1500, 15);
export const writeLimiter = limiter(30, 10);
