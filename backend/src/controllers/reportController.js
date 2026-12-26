import mongoose from "mongoose";
import Report from "../models/Report.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
import ApiError from "../utils/ApiError.js";

export const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason } = req.body || {};
    if (!["post", "profile"].includes(targetType)) throw new ApiError(400, "Choose a valid report type");
    if (typeof targetId !== "string" || !mongoose.isValidObjectId(targetId)) throw new ApiError(400, "Invalid reported item");
    if (typeof reason !== "string" || reason.trim().length < 5 || reason.trim().length > 500) throw new ApiError(400, "Reason must be 5-500 characters");
    if (targetType === "post") {
      const post = await Post.findById(targetId).select("_id author");
      if (!post) throw new ApiError(404, "Post not found");
      if (String(post.author) === String(req.user._id)) throw new ApiError(400, "You cannot report your own post");
    }
    if (targetType === "profile") {
      const targetUser = await User.findById(targetId).select("_id role");
      if (!targetUser) throw new ApiError(404, "Profile not found");
      if (String(targetUser._id) === String(req.user._id)) throw new ApiError(400, "You cannot report your own profile");
    }
    const existing = await Report.findOne({ reporter: req.user._id, targetType, target: targetId, status: "open" });
    if (existing) throw new ApiError(409, "You have already reported this item");
    const report = await Report.create({ reporter: req.user._id, targetType, target: targetId, reason: reason.trim() });
    res.status(201).json({ success: true, message: "Report submitted to the moderation team", reportId: report._id });
  } catch (error) { next(error); }
};
