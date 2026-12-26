import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Community from "../models/Community.js";
import Game from "../models/Game.js";
import Event from "../models/Event.js";
import Report from "../models/Report.js";
import ApiError from "../utils/ApiError.js";
import { removeUpload } from "../utils/imageFiles.js";

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const pageOf = (value) => Math.min(Math.max(Number.parseInt(value, 10) || 1, 1), 10000);
const limitOf = (value) => Math.min(Math.max(Number.parseInt(value, 10) || 12, 1), 50);
const safeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Attaches the reported post or profile to a report
const withTarget = async (report) => {
  const targetDetails = report.targetType === "post"
    ? await Post.findById(report.target).select("text image author").populate("author", "name username").lean()
    : await User.findById(report.target).select("name username avatar role isBanned").lean();
  return { ...report, targetDetails };
};
const searchFilter = (q, fields) => {
  if (typeof q !== "string" || !q.trim()) return {};
  const regex = { $regex: safeRegex(q.trim().slice(0, 60)), $options: "i" };
  return { $or: fields.map((field) => ({ [field]: regex })) };
};

export const overview = wrap(async (req, res) => {
  const [users, bannedUsers, posts, communities, games, events, openReports, resolvedReports, recentUsers, recentPosts, recentReports] = await Promise.all([
    User.countDocuments(), User.countDocuments({ isBanned: true }), Post.countDocuments(), Community.countDocuments(), Game.countDocuments(), Event.countDocuments(),
    Report.countDocuments({ status: "open" }), Report.countDocuments({ status: "resolved" }),
    User.find().select("name username email avatar role isBanned banReason createdAt").sort({ createdAt: -1 }).limit(5).lean(),
    Post.find().populate("author", "name username avatar").populate("game", "name").populate("community", "name").sort({ createdAt: -1 }).limit(5).lean(),
    Report.find().populate("reporter", "name username avatar").sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  const reports = await Promise.all(recentReports.map(withTarget));
  // "data" is the full record, so the dashboard can open it on click
  res.json({ success: true, counts: { users, bannedUsers, posts, communities, games, events, openReports, resolvedReports }, recentActivity: [
    ...recentUsers.map((item) => ({ type: "user", id: item._id, label: `${item.name} (@${item.username}) joined`, createdAt: item.createdAt, data: item })),
    ...recentPosts.map((item) => ({ type: "post", id: item._id, label: `New post by ${item.author?.name || "Unknown user"}`, createdAt: item.createdAt, data: item })),
    ...reports.map((item) => ({ type: "report", id: item._id, label: `${item.targetType} reported: ${item.reason}`, createdAt: item.createdAt, data: item })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10) });
});

export const listUsers = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = searchFilter(req.query.q, ["name", "username", "email"]);
  if (req.query.status === "banned") filter.isBanned = true;
  const [items, total] = await Promise.all([
    User.find(filter).select("name username email avatar role isBanned bannedAt banReason createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const setUserBan = wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid user id");
  const { banned, reason = "" } = req.body || {};
  if (typeof banned !== "boolean") throw new ApiError(400, "banned must be true or false");
  if (String(req.params.id) === String(req.user._id)) throw new ApiError(400, "You cannot ban your own admin account");
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, "User not found");
  if (target.role === "admin") throw new ApiError(403, "Admin accounts cannot be banned here");
  if (typeof reason !== "string" || reason.length > 300) throw new ApiError(400, "Ban reason must be 300 characters or fewer");
  target.isBanned = banned;
  target.bannedAt = banned ? new Date() : null;
  target.banReason = banned ? reason.trim() : "";
  await target.save();
  res.json({ success: true, message: banned ? "User banned" : "User unbanned", user: { id: target._id, isBanned: target.isBanned, bannedAt: target.bannedAt } });
});

export const listPosts = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = typeof req.query.q === "string" && req.query.q.trim() ? { text: { $regex: safeRegex(req.query.q.trim().slice(0, 60)), $options: "i" } } : {};
  const [items, total] = await Promise.all([
    Post.find(filter).populate("author", "name username avatar").populate("game", "name").populate("community", "name").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments(filter),
  ]);
  res.json({ success: true, items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const deletePost = wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid post id");
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, "Post not found");
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    User.updateMany({ savedPosts: post._id }, { $pull: { savedPosts: post._id } }),
    Report.deleteMany({ targetType: "post", target: post._id }),
  ]);
  await post.deleteOne();
  if (post.image) await removeUpload(post.image).catch(() => {});
  res.json({ success: true, message: "Post deleted" });
});

export const listReports = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = {};
  if (["open", "resolved"].includes(req.query.status)) filter.status = req.query.status;
  if (["post", "profile"].includes(req.query.targetType)) filter.targetType = req.query.targetType;
  const [items, total] = await Promise.all([
    Report.find(filter).populate("reporter", "name username avatar").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Report.countDocuments(filter),
  ]);
  const enriched = await Promise.all(items.map(withTarget));
  res.json({ success: true, items: enriched, page, limit, total, pages: Math.ceil(total / limit) });
});

export const resolveReport = wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid report id");
  const report = await Report.findByIdAndUpdate(req.params.id, { status: "resolved", resolvedBy: req.user._id, resolvedAt: new Date() }, { new: true, runValidators: true });
  if (!report) throw new ApiError(404, "Report not found");
  res.json({ success: true, message: "Report cleared", report });
});

export const listCommunities = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = searchFilter(req.query.q, ["name", "description"]);
  const [items, total] = await Promise.all([
    Community.find(filter).populate("game", "name").populate("owner", "name username").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Community.countDocuments(filter),
  ]);
  res.json({ success: true, items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const listGames = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = searchFilter(req.query.q, ["name", "slug", "developer"]);
  const [items, total] = await Promise.all([
    Game.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit).lean(), Game.countDocuments(filter),
  ]);
  res.json({ success: true, items, page, limit, total, pages: Math.ceil(total / limit) });
});

export const listEvents = wrap(async (req, res) => {
  const page = pageOf(req.query.page), limit = limitOf(req.query.limit);
  const filter = searchFilter(req.query.q, ["title", "description", "type"]);
  const [items, total] = await Promise.all([
    Event.find(filter).populate("game", "name").populate("host", "name username").sort({ startsAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Event.countDocuments(filter),
  ]);
  res.json({ success: true, items, page, limit, total, pages: Math.ceil(total / limit) });
});
