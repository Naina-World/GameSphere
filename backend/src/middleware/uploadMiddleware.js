import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import ApiError from "../utils/ApiError.js";
import { isRealImage, isRealVideo, cloudinaryEnabled, saveImage } from "../utils/imageFiles.js";

const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

// Profile pictures accept more formats. SVG is left out because it can carry scripts.
const AVATAR_EXTENSIONS = { ...EXTENSIONS, "image/gif": ".gif", "image/avif": ".avif", "image/bmp": ".bmp" };

const STORY_TYPES = { ...EXTENSIONS, "video/mp4": ".mp4", "video/webm": ".webm" };

const REEL_TYPES = { "video/mp4": ".mp4", "video/webm": ".webm" };

// Cloudinary's free plan accepts images up to 10 MB (videos up to 100 MB)
const MAX_CLOUD_IMAGE = 10 * 1024 * 1024;

// Sets req.file.url, which is what the controllers save in the database
const store = async (file, folder) => {
  if (!cloudinaryEnabled()) {
    // A free host deletes local files, so fail loudly instead of losing uploads
    if (process.env.NODE_ENV === "production") throw new ApiError(500, "Image storage is not configured");
    file.url = `/uploads/${folder}/${file.filename}`;
    return;
  }
  if (file.mimetype.startsWith("image/") && file.size > MAX_CLOUD_IMAGE) throw new ApiError(400, "Image must be 10 MB or smaller");
  file.url = await saveImage(file.path, folder);
  await fs.promises.unlink(file.path).catch(() => {});
};

const imageUpload = (folder, field, maxMb, types = EXTENSIONS) => {
  const dir = path.join(process.cwd(), "uploads", folder);
  fs.mkdirSync(dir, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, dir),
      filename: (req, file, cb) =>
        cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${types[file.mimetype]}`),
    }),
    fileFilter: (req, file, cb) =>
      types[file.mimetype]
        ? cb(null, true)
        : cb(new ApiError(400, `Only ${Object.values(types).map((e) => e.slice(1).toUpperCase()).join(", ")} files are allowed`)),
    limits: { fileSize: maxMb * 1024 * 1024, files: 1, fields: 5, fieldSize: 10 * 1024, parts: 6 },
  }).single(field);

  return (req, res, next) =>
    upload(req, res, async (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") return next(new ApiError(400, `File must be ${maxMb} MB or smaller`));
        return next(err.statusCode ? err : new ApiError(400, "Invalid upload"));
      }
      try {
        if (req.file && !(await (req.file?.mimetype.startsWith("video/") ? isRealVideo : isRealImage)(req.file.path))) {
          await fs.promises.unlink(req.file.path);
          return next(new ApiError(400, "That file is not a valid image or video"));
        }
        if (req.file) await store(req.file, folder);
        next();
      } catch (error) {
        if (req.file) await fs.promises.unlink(req.file.path).catch(() => {});
        next(error);
      }
    });
};

export const handleAvatarUpload = imageUpload("avatars", "avatar", 10, AVATAR_EXTENSIONS);
export const handlePostImage = imageUpload("posts", "image", 5);
export const handleStoryImage = imageUpload("stories", "image", 20, STORY_TYPES);
export const handleReelVideo = imageUpload("reels", "video", 20, REEL_TYPES);
