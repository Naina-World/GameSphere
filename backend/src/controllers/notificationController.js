import Notification from "../models/Notification.js";
import ApiError from "../utils/ApiError.js";
import { PAGE_SIZE, wrap, getPage, isId } from "../utils/http.js";

const toItem = (n) => ({
  id: n._id,
  type: n.type,
  detail: n.detail, // || ""
  target: n.target,
  read: n.read,
  createdAt: n.createdAt,
  actor: { name: n.actor?.name /* || "Deleted user" */, username: n.actor?.username, avatar: n.actor?.avatar /* || "" */ },
});

export const list = wrap(async (req, res) => {
  const page = getPage(req);
  const docs = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate("actor", "name username avatar");
  res.json({ success: true, hasMore: docs.length > PAGE_SIZE, items: docs.slice(0, PAGE_SIZE).map(toItem) });
});

export const unreadCount = wrap(async (req, res) => {
  res.json({ success: true, count: await Notification.countDocuments({ user: req.user._id, read: false }) });
});

export const markRead = wrap(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, "Invalid notification id");
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ success: true });
});

export const markAllRead = wrap(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true });
});
