import ApiError from "../utils/ApiError.js";

const MAX_DEPTH = 8;
const MAX_KEYS = 200;
const TEXT_FIELDS = new Set([
  "name", "displayName", "username", "bio", "text", "description", "title",
  "reason", "detail", "role", "rank", "platform", "preferredRegion", "preferredRoles",
  "preferredLanguages", "type", "status", "developer", "pollOptions",
]);

const cleanText = (value) => value
  .replace(/<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
  .replace(/<[^>]*>/g, "")
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
  .trim();

function sanitize(value, depth = 0, key = "") {
  if (depth > MAX_DEPTH) throw new ApiError(400, "Request data is too deeply nested");
  if (typeof value === "string") return TEXT_FIELDS.has(key) ? cleanText(value) : value;
  if (Array.isArray(value)) {
    if (value.length > MAX_KEYS) throw new ApiError(400, "Too many values in request");
    return value.map((item) => sanitize(item, depth + 1, key));
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length > MAX_KEYS) throw new ApiError(400, "Too many fields in request");
    const result = {};
    for (const [childKey, childValue] of entries) {
      if (childKey.startsWith("$") || childKey.includes(".")) throw new ApiError(400, "Invalid request field");
      result[childKey] = sanitize(childValue, depth + 1, childKey);
    }
    return result;
  }
  return value;
}

export default function sanitizeInput(req, res, next) {
  try {
    if (req.body && typeof req.body === "object") req.body = sanitize(req.body);
    if (req.query && typeof req.query === "object") {
      // Express 5 query is getter-only; sanitize a copy for downstream handlers.
      req.sanitizedQuery = sanitize(req.query);
    }
    next();
  } catch (error) { next(error); }
}
