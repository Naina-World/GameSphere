import mongoose from "mongoose";
import Community from "../models/Community.js";
import Membership from "../models/Membership.js";
import Game from "../models/Game.js";
import User from "../models/User.js";
import notify from "../utils/notify.js";
import ApiError from "../utils/ApiError.js";

const PAGE_SIZE = 12;
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const getPage = (req) => Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 1000);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toCommunity = (c, role) => ({
  id: c._id,
  name: c.name,
  description: c.description,
  game: { name: c.game?.name || "", slug: c.game?.slug || "" },
  membersCount: c.membersCount,
  role: role || null,
});

const findCommunity = async (id) => {
  const community = mongoose.isValidObjectId(id) && (await Community.findById(id).populate("game", "name slug"));
  if (!community) throw new ApiError(404, "Community not found");
  return community;
};
const roleOf = async (community, user) => (await Membership.findOne({ community, user }))?.role;

export const listCommunities = wrap(async (req, res) => {
  const page = getPage(req);
  const { q, game } = req.query;
  const filter = {};
  if (typeof q === "string" && q.trim()) filter.name = { $regex: escapeRegex(q.trim().slice(0, 40)), $options: "i" };
  if (typeof game === "string" && mongoose.isValidObjectId(game)) filter.game = game;

  const docs = await Community.find(filter)
    .sort({ membersCount: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate("game", "name slug");
  const mine = await Membership.find({ user: req.user._id, community: { $in: docs.map((d) => d._id) } });
  const roles = new Map(mine.map((m) => [String(m.community), m.role]));

  res.json({
    success: true,
    hasMore: docs.length > PAGE_SIZE,
    communities: docs.slice(0, PAGE_SIZE).map((c) => toCommunity(c, roles.get(String(c._id)))),
  });
});

export const createCommunity = wrap(async (req, res) => {
  const { name, description = "", game } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 40) {
    throw new ApiError(400, "Name must be 3-40 characters");
  }
  if (typeof description !== "string" || description.length > 300) {
    throw new ApiError(400, "Description must be 300 characters or fewer");
  }
  if (!(typeof game === "string" && mongoose.isValidObjectId(game) && (await Game.exists({ _id: game, isActive: true })))) {
    throw new ApiError(400, "Choose a game");
  }
  let community;
  try {
    community = await Community.create({ name: name.trim(), description: description.trim(), game, owner: req.user._id });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, "A community with that name already exists");
    throw error;
  }
  await Membership.create({ community: community._id, user: req.user._id, role: "owner" });
  await community.populate("game", "name slug");
  res.status(201).json({ success: true, community: toCommunity(community, "owner") });
});

export const getCommunity = wrap(async (req, res) => {
  const community = await findCommunity(req.params.id);
  res.json({ success: true, community: toCommunity(community, await roleOf(community._id, req.user._id)) });
});

export const joinCommunity = wrap(async (req, res) => {
  const community = await findCommunity(req.params.id);
  // Upsert so that joining twice never counts twice
  const result = await Membership.updateOne(
    { community: community._id, user: req.user._id },
    { $setOnInsert: { role: "member" } },
    { upsert: true }
  );
  if (result.upsertedCount) await Community.updateOne({ _id: community._id }, { $inc: { membersCount: 1 } });
  res.json({ success: true });
});

export const leaveCommunity = wrap(async (req, res) => {
  const community = await findCommunity(req.params.id);
  if (String(community.owner) === String(req.user._id)) throw new ApiError(400, "The owner cannot leave the community");
  const { deletedCount } = await Membership.deleteOne({ community: community._id, user: req.user._id });
  if (deletedCount) await Community.updateOne({ _id: community._id }, { $inc: { membersCount: -1 } });
  res.json({ success: true });
});

export const getMembers = wrap(async (req, res) => {
  const community = await findCommunity(req.params.id);
  const page = getPage(req);
  const docs = await Membership.find({ community: community._id })
    .sort({ createdAt: 1, _id: 1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate("user", "name username avatar");
  res.json({
    success: true,
    hasMore: docs.length > PAGE_SIZE,
    members: docs.slice(0, PAGE_SIZE).filter((m) => m.user).map((m) => ({
      id: m.user._id, name: m.user.name, username: m.user.username, avatar: m.user.avatar, role: m.role,
    })),
  });
});

// Any member can add another player
export const addMember = wrap(async (req, res) => {
  const community = await findCommunity(req.params.id);
  if (!(await roleOf(community._id, req.user._id))) throw new ApiError(403, "Only members can add members");
  const { userId } = req.body || {};
  const valid = typeof userId === "string" && mongoose.isValidObjectId(userId);
  if (!valid || !(await User.exists({ _id: userId, isBanned: { $ne: true } }))) throw new ApiError(400, "Choose a player");
  const result = await Membership.updateOne(
    { community: community._id, user: userId },
    { $setOnInsert: { role: "member" } },
    { upsert: true }
  );
  if (!result.upsertedCount) throw new ApiError(409, "Already a member");
  await Community.updateOne({ _id: community._id }, { $inc: { membersCount: 1 } });
  await notify([userId], req.user._id, "community_add", community._id, community.name);
  res.json({ success: true });
});
