import Story from "../models/Story.js";
import ApiError from "../utils/ApiError.js";
import { wrap, isId } from "../utils/http.js";
import { pagination } from "../utils/pagination.js";
import { removeUpload } from "../utils/imageFiles.js";

const toStory = (s, me) => ({
  id: s._id,
  image: s.image, // file URL, also used for videos
  isVideo: s.isVideo,
  createdAt: s.createdAt,
  author: { id: s.author?._id, name: s.author?.name /* || "Deleted user" */, username: s.author?.username, avatar: s.author?.avatar /* || "" */ },
  canDelete: String(s.author?._id) === String(me._id) || me.role === "admin",
});

// Removes expired stories together with their image files
const purge = async () => {
  const old = await Story.find({ expiresAt: { $lte: new Date() } }).limit(100);
  await Promise.all(old.map((s) => removeUpload(s.image)));
  await Story.deleteMany({ _id: { $in: old.map((s) => s._id) } });
};

export const listStories = wrap(async (req, res) => {
  await purge();
  const filter = { author: { $in: [req.user._id, ...req.user.following] }, expiresAt: { $gt: new Date() } };
  const { page, limit, skip } = pagination(req.query, { limit: 20, maxLimit: 50 });
  const [docs, total] = await Promise.all([
    Story.find(filter).sort({ createdAt: 1, _id: 1 }).skip(skip).limit(limit).populate("author", "name username avatar"),
    Story.countDocuments(filter),
  ]);
  res.json({ success: true, page, limit, total, pages: Math.ceil(total / limit), hasMore: page * limit < total, stories: docs.map((s) => toStory(s, req.user)) });
});

export const createStory = wrap(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Choose an image or video");
  const image = req.file.url;
  try {
    await Story.create({ author: req.user._id, image, isVideo: req.file.mimetype.startsWith("video/"), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) });
  } catch (error) {
    await removeUpload(image);
    throw error;
  }
  res.status(201).json({ success: true });
});

// Counts each player once. Your own views are not counted.
export const viewStory = wrap(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, "Story not found");
  await Story.updateOne(
    { _id: req.params.id, author: { $in: req.user.following, $ne: req.user._id }, expiresAt: { $gt: new Date() } },
    { $addToSet: { viewers: req.user._id } },
    { timestamps: false }
  );
  res.json({ success: true });
});

// Only the author can see who viewed
export const listViewers = wrap(async (req, res) => {
  const story = isId(req.params.id) && (await Story.findOne({ _id: req.params.id, author: req.user._id }).populate("viewers", "name username avatar"));
  if (!story) throw new ApiError(404, "Story not found");
  const { page, limit, skip } = pagination(req.query, { limit: 20, maxLimit: 50 });
  const all = [...story.viewers].reverse(); // newest first
  const players = all.slice(skip, skip + limit).map((u) => ({ id: u._id, name: u.name, username: u.username, avatar: u.avatar }));
  res.json({ success: true, players, total: all.length, hasMore: page * limit < all.length });
});

export const deleteStory = wrap(async (req, res) => {
  const story = isId(req.params.id) && (await Story.findById(req.params.id));
  if (!story) throw new ApiError(404, "Story not found");
  if (String(story.author) !== String(req.user._id) && req.user.role !== "admin") throw new ApiError(403, "You can only delete your own story");
  await story.deleteOne();
  await removeUpload(story.image);
  res.json({ success: true });
});
