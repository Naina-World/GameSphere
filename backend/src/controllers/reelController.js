import Reel from "../models/Reel.js";
import ApiError from "../utils/ApiError.js";
import { wrap, isId, text } from "../utils/http.js";
import { pagination, pageResult } from "../utils/pagination.js";
import { hiddenAuthors } from "../utils/privacy.js";
import { removeUpload } from "../utils/imageFiles.js";

const toReel = (r, me) => ({
  id: r._id,
  video: r.video,
  caption: r.caption,
  author: { id: r.author?._id, name: r.author?.name, username: r.author?.username, avatar: r.author?.avatar },
  canDelete: String(r.author?._id) === String(me._id) || me.role === "admin",
});

export const listReels = wrap(async (req, res) => {
  const filter = { author: { $nin: await hiddenAuthors(req.user) } };
  const { page, limit, skip } = pagination(req.query, { limit: 5, maxLimit: 20 });
  const [docs, total] = await Promise.all([
    Reel.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).populate("author", "name username avatar"),
    Reel.countDocuments(filter),
  ]);
  res.json(pageResult(docs.map((r) => toReel(r, req.user)), total, page, limit));
});

export const createReel = wrap(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Choose a video");
  const video = req.file.url;
  try {
    await Reel.create({ author: req.user._id, video, caption: text(req.body.caption, "Caption", 200) });
  } catch (error) {
    await removeUpload(video);
    throw error;
  }
  res.status(201).json({ success: true });
});

export const deleteReel = wrap(async (req, res) => {
  const reel = isId(req.params.id) && (await Reel.findById(req.params.id));
  if (!reel) throw new ApiError(404, "Reel not found");
  if (String(reel.author) !== String(req.user._id) && req.user.role !== "admin") throw new ApiError(403, "You can only delete your own reel");
  await reel.deleteOne();
  await removeUpload(reel.video);
  res.json({ success: true });
});
