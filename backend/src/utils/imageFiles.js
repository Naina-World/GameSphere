import fs from "fs/promises";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

// Checks the file's first bytes, because the browser's mimetype can be faked
export const isRealImage = async (filePath) => {
  const handle = await fs.open(filePath, "r");
  try {
    const b = Buffer.alloc(12);
    await handle.read(b, 0, 12, 0);
    const jpg = b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const webp = b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";
    const gif = ["GIF87a", "GIF89a"].includes(b.toString("ascii", 0, 6));
    const avif = b.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(b.toString("ascii", 8, 12));
    const bmp = b.toString("ascii", 0, 2) === "BM";
    return jpg || png || webp || gif || avif || bmp;
  } finally {
    await handle.close();
  }
};

// Cloudinary is used when its three variables are set. Otherwise files stay in /uploads (local development).
export const cloudinaryEnabled = () => {
  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (!cloud_name || !api_key || !api_secret) return false;
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  return true;
};

const ROOT = "game-sphere";

// Accepts a file path or a Buffer and returns the permanent https URL
export const saveImage = async (source, folder) => {
  if (!cloudinaryEnabled()) throw new Error("Cloudinary is not configured");
  const options = { folder: `${ROOT}/${folder}`, resource_type: "auto" };
  const result = Buffer.isBuffer(source)
    ? await new Promise((resolve, reject) =>
        cloudinary.uploader.upload_stream(options, (error, data) => (error ? reject(error) : resolve(data))).end(source))
    : await cloudinary.uploader.upload(source, options);
  return result.secure_url;
};

// Deletes a stored "/uploads/..." file or one of our Cloudinary files. Ignores anything else.
export const removeUpload = async (url) => {
  if (url?.startsWith("/uploads/")) {
    await fs.unlink(path.join(process.cwd(), url)).catch(() => {});
    return;
  }
  const match = url?.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\/(image|video)\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i);
  if (!match || !cloudinaryEnabled() || match[1] !== process.env.CLOUDINARY_CLOUD_NAME) return;
  const [, , resource_type, publicId] = match;
  if (!publicId.startsWith(`${ROOT}/`)) return;
  await cloudinary.uploader
    .destroy(publicId, { resource_type, invalidate: true })
    .catch((error) => console.error("Cloudinary delete failed:", error.message));
};

// MP4 has "ftyp" at byte 4; WebM starts with the EBML header
export const isRealVideo = async (filePath) => {
  const handle = await fs.open(filePath, "r");
  try {
    const b = Buffer.alloc(12);
    await handle.read(b, 0, 12, 0);
    const mp4 = b.toString("ascii", 4, 8) === "ftyp";
    const webm = b.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    return mp4 || webm;
  } finally {
    await handle.close();
  }
};
