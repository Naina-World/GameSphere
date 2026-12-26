import SquadPost from "../models/SquadPost.js";
import User from "../models/User.js";
import notify from "../utils/notify.js";
import ApiError from "../utils/ApiError.js";
import { PAGE_SIZE, wrap, getPage, isId, like, text, whole, requireGame } from "../utils/http.js";

const POPULATE = [
  { path: "author", select: "name username avatar" },
  { path: "game", select: "name" },
  { path: "requests.user", select: "name username avatar" },
];
const person = (u) => ({ id: u?._id, name: u?.name || "Deleted user", username: u?.username || "deleted", avatar: u?.avatar || "" });

// Only the owner of a post sees who asked to join
const toSquad = (p, me) => {
  const isOwner = String(p.author?._id) === String(me._id);
  return {
    id: p._id,
    author: person(p.author),
    game: p.game?.name || "",
    role: p.role,
    rank: p.rank,
    description: p.description,
    slots: p.slots,
    status: p.status,
    isOwner,
    canDelete: isOwner || me.role === "admin",
    myRequest: p.requests.find((r) => String(r.user?._id) === String(me._id))?.status || null,
    requests: isOwner ? p.requests.filter((r) => r.user).map((r) => ({ ...person(r.user), status: r.status })) : [],
  };
};

const find = async (id) => {
  const post = isId(id) && (await SquadPost.findById(id));
  if (!post) throw new ApiError(404, "Squad post not found");
  return post;
};

export const listSquads = wrap(async (req, res) => {
  const page = getPage(req);
  const { game, role, rank, mine } = req.query;
  const filter = mine === "true" ? { $or: [{ author: req.user._id }, { "requests.user": req.user._id }] } : { status: "open" };
  if (isId(game)) filter.game = game;
  if (typeof role === "string" && role.trim()) filter.role = like(role);
  if (typeof rank === "string" && rank.trim()) filter.rank = like(rank);
  const docs = await SquadPost.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).populate(POPULATE);
  res.json({ success: true, hasMore: docs.length > PAGE_SIZE, items: docs.slice(0, PAGE_SIZE).map((p) => toSquad(p, req.user)) });
});

// GET /api/squads/suggestions  open squads picked for the signed-in user
export const suggestSquads = wrap(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);
  const me = req.user;
  const banned = await User.find({ isBanned: true }).distinct("_id");
  const ranked = await SquadPost.aggregate([
    { $match: { status: "open", slots: { $gt: 0 }, author: { $nin: [me._id, ...banned] }, "requests.user": { $ne: me._id } } },
    // Same game counts most, then people you follow, then newest
    { $addFields: {
      sameGame: { $in: ["$game", { $literal: me.games || [] }] },
      followed: { $in: ["$author", { $literal: me.following || [] }] },
    } },
    { $sort: { sameGame: -1, followed: -1, createdAt: -1, _id: -1 } },
    { $limit: limit },
  ]);
  const docs = await SquadPost.populate(ranked, POPULATE);
  res.json({ success: true, items: docs.map((p) => ({ ...toSquad(p, me), sameGame: p.sameGame, followed: p.followed })) });
});

export const createSquad = wrap(async (req, res) => {
  const body = req.body || {};
  const post = await SquadPost.create({
    author: req.user._id,
    game: await requireGame(body.game),
    role: text(body.role, "Role", 30, 2),
    rank: text(body.rank, "Rank", 30),
    description: text(body.description, "Description", 300),
    slots: whole(body.slots, "Slots", 1, 10),
  });
  await post.populate(POPULATE);
  res.status(201).json({ success: true, item: toSquad(post, req.user) });
});

export const requestJoin = wrap(async (req, res) => {
  const post = await find(req.params.id);
  if (String(post.author) === String(req.user._id)) throw new ApiError(400, "This is your own post");
  const result = await SquadPost.updateOne(
    { _id: post._id, status: "open", "requests.user": { $ne: req.user._id } },
    { $push: { requests: { user: req.user._id } } }
  );
  if (!result.modifiedCount) throw new ApiError(409, post.status === "open" ? "You already sent a request" : "This squad is closed");
  await notify([post.author], req.user._id, "squad_request", post._id);
  res.json({ success: true });
});

export const answerRequest = wrap(async (req, res) => {
  const post = await find(req.params.id);
  if (String(post.author) !== String(req.user._id)) throw new ApiError(403, "Only the owner can answer requests");
  const { status } = req.body || {};
  const { userId } = req.params;
  if (!["accepted", "declined"].includes(status) || !isId(userId)) throw new ApiError(400, "Invalid answer");
  const accept = status === "accepted";
  // One atomic update, so two clicks can never overfill the squad
  const result = await SquadPost.updateOne(
    { _id: post._id, requests: { $elemMatch: { user: userId, status: "pending" } }, ...(accept && { slots: { $gt: 0 } }) },
    { $set: { "requests.$.status": status }, ...(accept && { $inc: { slots: -1 } }) }
  );
  if (!result.modifiedCount) throw new ApiError(409, "Request is already answered or the squad is full");
  await SquadPost.updateOne({ _id: post._id, slots: 0 }, { status: "closed" });
  await notify([userId], req.user._id, "squad_answer", post._id, status);
  res.json({ success: true });
});

export const deleteSquad = wrap(async (req, res) => {
  const post = await find(req.params.id);
  if (String(post.author) !== String(req.user._id) && req.user.role !== "admin") throw new ApiError(403, "You can only delete your own post");
  await post.deleteOne();
  res.json({ success: true });
});
