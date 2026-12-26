import mongoose from "mongoose";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import Community from "../models/Community.js";
import Membership from "../models/Membership.js";
import Game from "../models/Game.js";
import ApiError from "../utils/ApiError.js";
import { canSee, hiddenAuthors } from "../utils/privacy.js";
import notify from "../utils/notify.js";
import { removeUpload } from "../utils/imageFiles.js";

const PAGE_SIZE = 10;
const AUTHOR = "name username avatar";
export const POPULATE = [{ path: "author", select: AUTHOR }, { path: "game", select: "name" }, { path: "community", select: "name" }];

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const getPage = (req) => Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 1000);
const has = (list, id) => (list || []).some((x) => String(x) === String(id));
const toAuthor = (a) => ({ id: a?._id, name: a?.name || "Deleted user", username: a?.username || "deleted", avatar: a?.avatar || "" });

export const toPost = (p, me) => ({
  id: p._id,
  author: toAuthor(p.author),
  game: p.game?.name || "",
  community: p.community ? { id: p.community._id, name: p.community.name } : null,
  text: p.text,
  image: p.image,
  likesCount: p.likes.length,
  liked: has(p.likes, me._id),
  saved: has(me.savedPosts, p._id),
  commentsCount: p.commentsCount,
  poll: p.poll?.options?.length
    ? {
        options: p.poll.options.map((o) => ({ text: o.text, votes: o.votes.length })),
        myVote: p.poll.options.findIndex((o) => has(o.votes, me._id)), // -1 = not voted
      }
    : null,
  canDelete: String(p.author?._id) === String(me._id) || me.role === "admin",
  createdAt: p.createdAt,
});

const findPost = async (id, me) => {
  const post = mongoose.isValidObjectId(id) && (await Post.findById(id));
  if (!post) throw new ApiError(404, "Post not found");
  const author = await User.findById(post.author).select("isPrivate");
  if (author && !canSee(author, me)) throw new ApiError(404, "Post not found");
  return post;
};

// One extra document is fetched to know if there is a next page
const sendPage = (res, docs, page, me) =>
  res.json({ success: true, page, hasMore: docs.length > PAGE_SIZE, posts: docs.slice(0, PAGE_SIZE).map((p) => toPost(p, me)) });

export const getFeed = wrap(async (req, res) => {
  const page = getPage(req);
  const skip = (page - 1) * PAGE_SIZE;
  let docs;
  const hidden = await hiddenAuthors(req.user);

  if (req.query.tab === "trending") {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const raw = await Post.aggregate([
      { $match: { createdAt: { $gte: since }, author: { $nin: hidden } } },
      { $addFields: { score: { $size: "$likes" } } },
      { $sort: { score: -1, createdAt: -1, _id: -1 } },
      { $skip: skip },
      { $limit: PAGE_SIZE + 1 },
    ]);
    docs = await Post.populate(raw, POPULATE);
  } else {
    const filter = { author: { $nin: hidden } };
    if (req.query.tab === "following") filter.author.$in = req.user.following;
    const { game, community, author } = req.query;
    if (author !== undefined) {
      if (!(typeof author === "string" && mongoose.isValidObjectId(author))) throw new ApiError(400, "Invalid author");
      filter.author.$in = [author];
    }
    if (typeof game === "string" && mongoose.isValidObjectId(game)) filter.game = game;
    if (community !== undefined) {
      if (!(typeof community === "string" && mongoose.isValidObjectId(community))) throw new ApiError(400, "Invalid community");
      filter.community = community;
    }
    docs = await Post.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(PAGE_SIZE + 1).populate(POPULATE);
  }
  sendPage(res, docs, page, req.user);
});

export const getSaved = wrap(async (req, res) => {
  const page = getPage(req);
  const docs = await Post.find({ _id: { $in: req.user.savedPosts }, author: { $nin: await hiddenAuthors(req.user) } })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate(POPULATE);
  sendPage(res, docs, page, req.user);
});

export const createPost = wrap(async (req, res) => {
  const image = req.file?.url || "";
  try {
    let { text = "", game = "", community = "" } = req.body || {};
    if (typeof text !== "string" || text.trim().length > 500) throw new ApiError(400, "Post must be 500 characters or fewer");
    if (!text.trim() && !image) throw new ApiError(400, "Write something or add an image");
    const raw = req.body?.pollOptions;
    let poll;
    if (raw !== undefined) {
      const options = Array.isArray(raw) ? raw.map((o) => String(o).trim()).filter(Boolean) : [];
      if (!text.trim()) throw new ApiError(400, "Write the poll question");
      if (options.length < 2 || options.length > 4 || options.some((o) => o.length > 60)) {
        throw new ApiError(400, "A poll needs 2-4 options of up to 60 characters");
      }
      poll = { options: options.map((o) => ({ text: o, votes: [] })) };
    }
    if (game && !(typeof game === "string" && mongoose.isValidObjectId(game) && (await Game.exists({ _id: game, isActive: true })))) {
      throw new ApiError(400, "Unknown game");
    }
    if (community) {
      const valid = typeof community === "string" && mongoose.isValidObjectId(community);
      const found = valid && (await Community.findById(community));
      if (!found || !(await Membership.exists({ community, user: req.user._id }))) {
        throw new ApiError(403, "Join the community to post in it");
      }
      game = String(found.game);
    }
    const post = await Post.create({ author: req.user._id, text: text.trim(), image, game: game || null, community: community || null, poll });
    await post.populate(POPULATE);
    res.status(201).json({ success: true, post: toPost(post, req.user) });
  } catch (error) {
    await removeUpload(image);
    throw error;
  }
});

export const deletePost = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  if (String(post.author) !== String(req.user._id) && req.user.role !== "admin") {
    throw new ApiError(403, "You can only delete your own posts");
  }
  await Promise.all([
    post.deleteOne(),
    Comment.deleteMany({ post: post._id }),
    User.updateMany({ savedPosts: post._id }, { $pull: { savedPosts: post._id } }),
    removeUpload(post.image),
  ]);
  res.json({ success: true });
});

export const toggleLike = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const liked = !has(post.likes, req.user._id);
  const updated = await Post.findByIdAndUpdate(
    post._id,
    liked ? { $addToSet: { likes: req.user._id } } : { $pull: { likes: req.user._id } },
    { new: true, timestamps: false }
  );
  if (!updated) throw new ApiError(404, "Post not found");
  if (liked) await notify([post.author], req.user._id, "like", post._id);
  res.json({ success: true, liked, likesCount: updated.likes.length });
});

export const toggleSave = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const saved = !has(req.user.savedPosts, post._id);
  await User.updateOne(
    { _id: req.user._id },
    saved ? { $addToSet: { savedPosts: post._id } } : { $pull: { savedPosts: post._id } }
  );
  res.json({ success: true, saved });
});

const toComment = (c, post, me) => ({
  id: c._id,
  text: c.text,
  author: toAuthor(c.author),
  createdAt: c.createdAt,
  canDelete: [String(c.author?._id), String(post.author)].includes(String(me._id)) || me.role === "admin",
});

export const getComments = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const page = getPage(req);
  const docs = await Comment.find({ post: post._id })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate("author", AUTHOR);
  res.json({ success: true, hasMore: docs.length > PAGE_SIZE, comments: docs.slice(0, PAGE_SIZE).map((c) => toComment(c, post, req.user)) });
});

export const addComment = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const text = req.body?.text;
  if (typeof text !== "string" || !text.trim() || text.trim().length > 300) {
    throw new ApiError(400, "Comment must be 1-300 characters");
  }
  const comment = await Comment.create({ post: post._id, author: req.user._id, text: text.trim() });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } }, { timestamps: false });
  await notify([post.author], req.user._id, "comment", post._id);
  await comment.populate("author", AUTHOR);
  res.status(201).json({ success: true, comment: toComment(comment, post, req.user) });
});

export const deleteComment = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const { commentId } = req.params;
  const comment = mongoose.isValidObjectId(commentId) && (await Comment.findOne({ _id: commentId, post: post._id }));
  if (!comment) throw new ApiError(404, "Comment not found");
  if (![String(comment.author), String(post.author)].includes(String(req.user._id)) && req.user.role !== "admin") {
    throw new ApiError(403, "You cannot delete this comment");
  }
  const { deletedCount } = await Comment.deleteOne({ _id: comment._id });
  if (deletedCount) await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: -1 } }, { timestamps: false });
  res.json({ success: true });
});

export const votePoll = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const option = req.body?.option;
  if (!Number.isInteger(option) || !post.poll?.options?.[option]) throw new ApiError(400, "Invalid poll option");
  // One vote per player; voting again moves it
  await Post.updateOne({ _id: post._id }, { $pull: { "poll.options.$[].votes": req.user._id } }, { timestamps: false });
  const updated = await Post.findByIdAndUpdate(
    post._id,
    { $addToSet: { [`poll.options.${option}.votes`]: req.user._id } },
    { new: true, timestamps: false }
  ).populate(POPULATE);
  res.json({ success: true, poll: toPost(updated, req.user).poll });
});

export const getLikes = wrap(async (req, res) => {
  const post = await findPost(req.params.id, req.user);
  const page = getPage(req);
  const ids = post.likes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const users = await User.find({ _id: { $in: ids } }).select(AUTHOR);
  res.json({ success: true, hasMore: page * PAGE_SIZE < post.likes.length, players: users.map(toAuthor) });
});
