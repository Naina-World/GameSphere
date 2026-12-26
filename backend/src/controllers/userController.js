import mongoose from "mongoose";
import User from "../models/User.js";
import Game from "../models/Game.js";
import Post from "../models/Post.js";
import { canSee } from "../utils/privacy.js";
import { isId } from "../utils/http.js";
import ApiError from "../utils/ApiError.js";
import { removeUpload } from "../utils/imageFiles.js";
import notify from "../utils/notify.js";
import { pagination, pageResult } from "../utils/pagination.js";

// Shapes the user object sent to the frontend
const toProfile = (user, viewerId) => {
  const isSelf = viewerId && String(user._id) === String(viewerId);
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    coverImage: user.coverImage,
    bio: user.bio,
    games: user.games,
    gamingProfile: user.gamingProfile,
    followersCount: user.followers?.length || 0,
    followingCount: user.following?.length || 0,
    isFollowing: viewerId
      ? (user.followers || []).some((f) => String(f) === String(viewerId))
      : false,
    isSelf: Boolean(isSelf),
    isPrivate: user.isPrivate,
    isRequested: (user.followRequests || []).some((f) => String(f) === String(viewerId)),
    ...(isSelf && { email: user.email, role: user.role }),
    createdAt: user.createdAt,
  };
};

// :id can be a Mongo id or a username (/profile/arjun.gg)
const findByIdOrUsername = (idOrUsername) =>
  mongoose.isValidObjectId(idOrUsername)
    ? User.findById(idOrUsername)
    : User.findOne({ username: String(idOrUsername).toLowerCase() });

// GET /api/users/:id
export const getUser = async (req, res, next) => {
  try {
    const user = await findByIdOrUsername(req.params.id).populate("games");
    if (!user) throw new ApiError(404, "User not found");

    const postsCount = await Post.countDocuments({ author: user._id });
    res.status(200).json({ success: true, user: { ...toProfile(user, req.user._id), postsCount, canView: canSee(user, req.user) } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id  (only your own profile)
export const updateUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(400, "Invalid user id");
    }

    if (String(req.user._id) !== String(req.params.id)) {
      throw new ApiError(403, "You can only edit your own profile");
    }

    const { name, username, bio, games, isPrivate } = req.body;
    const updates = {};

    if (isPrivate !== undefined) {
      if (typeof isPrivate !== "boolean") throw new ApiError(400, "isPrivate must be true or false");
      updates.isPrivate = isPrivate;
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 40) {
        throw new ApiError(400, "Name must be 2-40 characters");
      }
      updates.name = name.trim();
    }

    if (username !== undefined) {
      if (typeof username !== "string" || !/^[a-zA-Z0-9._-]{3,20}$/.test(username.trim())) {
        throw new ApiError(
          400,
          "Username must be 3-20 characters and contain only letters, numbers, dots, underscores or hyphens"
        );
      }
      const clean = username.trim().toLowerCase();
      const taken = await User.findOne({ username: clean, _id: { $ne: req.user._id } });
      if (taken) throw new ApiError(409, "That username is already taken");
      updates.username = clean;
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 300) {
        throw new ApiError(400, "Bio must be 300 characters or fewer");
      }
      updates.bio = bio.trim();
    }

    if (games !== undefined) {
      const valid = Array.isArray(games) && games.length <= 20 && games.every((id) => isId(id));
      const ids = valid ? [...new Set(games)] : [];
      if (!valid || (await Game.countDocuments({ _id: { $in: ids }, isActive: true })) !== ids.length) {
        throw new ApiError(400, "Choose up to 20 valid games");
      }
      updates.games = ids;
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, "Provide at least one profile field to update");
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).populate("games");

    // Going public accepts everyone who was waiting
    if (updates.isPrivate === false && user.followRequests.length) {
      const waiting = user.followRequests;
      await User.updateMany({ _id: { $in: waiting } }, { $addToSet: { following: user._id } });
      await User.updateOne({ _id: user._id }, { $addToSet: { followers: { $each: waiting } }, $set: { followRequests: [] } });
      user.followers.addToSet(...waiting);
    }

    res.status(200).json({
      success: true,
      message: "Profile updated",
      user: toProfile(user, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id/avatar  (multipart/form-data, field name: "avatar")
export const updateAvatar = async (req, res, next) => {
  try {
    if (String(req.user._id) !== req.params.id) {
      await removeUpload(req.file?.url);
      throw new ApiError(403, "You can only edit your own profile");
    }
    if (!req.file) throw new ApiError(400, "Please choose an image to upload");

    const oldAvatar = req.user.avatar;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.file.url },
      { new: true }
    ).populate("games");

    // Remove the previous uploaded file so the folder does not fill up
    await removeUpload(oldAvatar);

    res.status(200).json({
      success: true,
      message: "Avatar updated",
      user: toProfile(user, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/:id/follow
export const followUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid user id");
    if (String(req.user._id) === req.params.id) {
      throw new ApiError(400, "You cannot follow yourself");
    }

    const target = await User.findById(req.params.id);
    if (!target) throw new ApiError(404, "User not found");

    if (target.isPrivate && !target.followers.some((f) => String(f) === String(req.user._id))) {
      await User.updateOne({ _id: target._id }, { $addToSet: { followRequests: req.user._id } });
      await notify([target._id], req.user._id, "follow_request");
      return res.status(200).json({
        success: true,
        message: "Follow request sent",
        followersCount: target.followers.length,
        isFollowing: false,
        isRequested: true,
      });
    }

    await User.findByIdAndUpdate(target._id, { $addToSet: { followers: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: target._id } });
    await notify([target._id], req.user._id, "follow");

    const updated = await User.findById(target._id);
    res.status(200).json({
      success: true,
      message: "Followed",
      followersCount: updated.followers.length,
      isFollowing: true,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id/follow
export const unfollowUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid user id");
    if (String(req.user._id) === String(req.params.id)) {
      throw new ApiError(400, "You cannot unfollow yourself");
    }

    const target = await User.findById(req.params.id);
    if (!target) throw new ApiError(404, "User not found");

    await User.findByIdAndUpdate(target._id, { $pull: { followers: req.user._id, followRequests: req.user._id } });
    await User.findByIdAndUpdate(req.user._id, { $pull: { following: target._id } });

    const updated = await User.findById(target._id);
    res.status(200).json({
      success: true,
      message: "Unfollowed",
      followersCount: updated.followers.length,
      isFollowing: false,
    });
  } catch (error) {
    next(error);
  }
};
// GET /api/users?q=&game=  (player search, public fields only)
export const searchPlayers = async (req, res, next) => {
  try {
    const { q, game } = req.query;
    const filter = { _id: { $ne: req.user._id } };
    if (typeof q === "string" && q.trim()) {
      const match = { $regex: q.trim().slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: match }, { username: match }];
    }
    if (typeof game === "string" && mongoose.isValidObjectId(game)) filter.games = game;
    const { page, limit, skip } = pagination(req.query, { limit: 20, maxLimit: 50 });
    const [users, total] = await Promise.all([
      User.find(filter).select("name username avatar games").sort({ username: 1 }).skip(skip).limit(limit).populate("games", "name"),
      User.countDocuments(filter),
    ]);
    res.json(pageResult(users.map((u) => ({ id: u._id, name: u.name, username: u.username, avatar: u.avatar, games: u.games.map((g) => g.name) })), total, page, limit, "players"));
  } catch (error) {
    next(error);
  }
};


// GET /api/users/suggestions  players you don't follow yet, shared games first
export const suggestPlayers = async (req, res, next) => {
  try {
    const me = req.user;
    const ranked = await User.aggregate([
      { $match: { _id: { $nin: [me._id, ...me.following] }, isBanned: { $ne: true }, role: "user" } },
      { $addFields: { shared: { $size: { $setIntersection: ["$games", { $literal: me.games }] } } } },
      { $sort: { shared: -1, createdAt: -1, _id: -1 } },
      { $limit: 3 },
      { $project: { name: 1, username: 1, avatar: 1, games: 1, "gamingProfile.preferredRoles": 1 } },
    ]);
    const users = await User.populate(ranked, { path: "games", select: "name" });

    res.json({
      success: true,
      players: users.map((u) => ({
        id: u._id,
        name: u.name,
        username: u.username,
        avatar: u.avatar,
        meta: [u.games?.[0]?.name, u.gamingProfile?.preferredRoles?.[0]].filter(Boolean).join(" · "),
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Shared by the followers and following lists. field is "followers" or "following"
const listConnections = (field) => async (req, res, next) => {
  try {
    const user = await findByIdOrUsername(req.params.id).select(`${field} isPrivate`);
    if (!user) throw new ApiError(404, "User not found");
    if (!canSee(user, req.user)) throw new ApiError(403, "This account is private");

    const { page, limit, skip } = pagination(req.query, { limit: 20, maxLimit: 50 });
    const filter = { _id: { $in: user[field] }, isBanned: { $ne: true } };
    const [users, total] = await Promise.all([
      User.find(filter).select("name username avatar").sort({ username: 1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    const players = users.map((u) => ({
      id: u._id,
      name: u.name,
      username: u.username,
      avatar: u.avatar,
      isFollowing: req.user.following.some((f) => String(f) === String(u._id)),
      isSelf: String(u._id) === String(req.user._id),
    }));
    res.json(pageResult(players, total, page, limit, "players"));
  } catch (error) {
    next(error);
  }
};

export const getFollowers = listConnections("followers");
export const getFollowing = listConnections("following");

// GET /api/users/requests  people waiting for your approval
export const getFollowRequests = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $in: req.user.followRequests }, isBanned: { $ne: true } })
      .select("name username avatar")
      .limit(100);
    res.json({ success: true, players: users.map((u) => ({ id: u._id, name: u.name, username: u.username, avatar: u.avatar })) });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/requests/:userId  { accept: true | false }
export const answerFollowRequest = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!isId(userId) || !req.user.followRequests.some((f) => String(f) === userId)) {
      throw new ApiError(404, "Follow request not found");
    }
    const accept = req.body.accept === true;
    await User.updateOne(
      { _id: req.user._id },
      { $pull: { followRequests: userId }, ...(accept && { $addToSet: { followers: userId } }) }
    );
    if (accept) {
      await User.updateOne({ _id: userId }, { $addToSet: { following: req.user._id } });
      await notify([userId], req.user._id, "follow_accept");
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
