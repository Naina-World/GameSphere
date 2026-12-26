import Post from "../models/Post.js";
import User from "../models/User.js";
import Game from "../models/Game.js";
import Community from "../models/Community.js";
import Event from "../models/Event.js";
import { hiddenAuthors } from "../utils/privacy.js";
import ApiError from "../utils/ApiError.js";
import { wrap, like } from "../utils/http.js";
import { pagination } from "../utils/pagination.js";
import { toPost, POPULATE } from "./postController.js";

// GET /api/explore?q=
export const explore = wrap(async (req, res) => {
  const { q } = req.query;
  if (typeof q !== "string" || !q.trim()) throw new ApiError(400, "Type something to search");
  const match = like(q);
  const { page, limit, skip } = pagination(req.query, { limit: 8, maxLimit: 30 });
  const [hidden, gameIds] = await Promise.all([hiddenAuthors(req.user), Game.find({ name: match }).distinct("_id")]);
  const [posts, players, games, communities, events] = await Promise.all([
    Post.find({ $or: [{ text: match }, { game: { $in: gameIds } }], author: { $nin: hidden } }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(POPULATE),
    User.find({ $or: [{ name: match }, { username: match }] }).select("name username avatar").skip(skip).limit(limit),
    Game.find({ name: match, isActive: true }).select("name slug genre").skip(skip).limit(limit),
    Community.find({ name: match }).select("name membersCount").sort({ membersCount: -1 }).skip(skip).limit(limit),
    Event.find({ title: match, startsAt: { $gte: new Date() } }).select("title startsAt type").sort({ startsAt: 1 }).skip(skip).limit(limit),
  ]);

  res.json({
    success: true, page, limit,
    posts: posts.map((p) => toPost(p, req.user)),
    players: players.map((u) => ({ id: u._id, name: u.name, username: u.username, avatar: u.avatar })),
    games: games.map((g) => ({ id: g._id, name: g.name, slug: g.slug, genre: g.genre })),
    communities: communities.map((c) => ({ id: c._id, name: c.name, membersCount: c.membersCount })),
    events: events.map((e) => ({ id: e._id, title: e.title, type: e.type, startsAt: e.startsAt })),
  });
});
