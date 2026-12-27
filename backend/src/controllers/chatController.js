import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { wrap, isId, text } from "../utils/http.js";
import { pagination, pageResult } from "../utils/pagination.js";
import { emitTo, isOnline } from "../socket.js";
import { encryptText, decryptText } from "../utils/messageCrypto.js";

const PEOPLE = "name username avatar";
const person = (u) => ({ id: u._id, name: u.name, username: u.username, avatar: u.avatar, online: isOnline(u._id) });

const toChat = (c, me) => {
  const others = c.members.filter((m) => String(m._id) !== String(me));
  return {
    id: c._id,
    type: c.type,
    name: c.type === "group" ? c.name : others[0]?.name || "Deleted user",
    members: c.members.map(person),
    other: c.type === "direct" && others[0] ? person(others[0]) : null,
    lastMessage: c.lastMessage?.at ? { text: decryptText(c.lastMessage.text, c._id), at: c.lastMessage.at } : null,
    unread: c.unread?.get(String(me)) || 0,
  };
};
const toMessage = (m) => ({
  id: m._id,
  conversationId: m.conversation,
  text: decryptText(m.text, m.conversation),
  senderId: m.sender?._id,
  senderName: m.sender?.name || "Deleted user",
  createdAt: m.createdAt,
});

// Someone who is not a member gets 404, the same as a chat that does not exist
const findChat = async (id, userId) => {
  const chat = isId(id) && (await Conversation.findOne({ _id: id, members: userId }));
  if (!chat) throw new ApiError(404, "Conversation not found");
  return chat;
};

export const listChats = wrap(async (req, res) => {
  const { page, limit, skip } = pagination(req.query, { limit: 20, maxLimit: 50 });
  const filter = { members: req.user._id };
  const [chats, total] = await Promise.all([
    Conversation.find(filter).sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(limit).populate("members", PEOPLE),
    Conversation.countDocuments(filter),
  ]);
  res.json(pageResult(chats.map((c) => toChat(c, req.user._id)), total, page, limit, "conversations"));
});

// { userId } opens a direct chat, { name, memberIds } creates a group
export const createChat = wrap(async (req, res) => {
  const me = String(req.user._id);
  const { userId, name, memberIds } = req.body || {};
  let chat;
  if (userId !== undefined) {
    if (!isId(userId) || userId === me || !(await User.exists({ _id: userId }))) throw new ApiError(400, "Choose another player");
    const directKey = [me, userId].sort().join(":");
    chat = await Conversation.findOneAndUpdate(
      { directKey },
      { $setOnInsert: { type: "direct", members: [me, userId] } },
      { upsert: true, returnDocument: "after" }
    );
  } else {
    const ids = Array.isArray(memberIds) ? [...new Set(memberIds)].filter((id) => id !== me) : [];
    if (ids.length < 2 || ids.length > 19 || !ids.every(isId)) throw new ApiError(400, "Pick 2 to 19 other players");
    if ((await User.countDocuments({ _id: { $in: ids } })) !== ids.length) throw new ApiError(400, "Some players no longer exist");
    chat = await Conversation.create({ type: "group", name: text(name, "Group name", 40, 2), members: [me, ...ids] });
    emitTo(ids, "conversation", { id: chat._id });
  }
  await chat.populate("members", PEOPLE);
  res.status(201).json({ success: true, conversation: toChat(chat, me) });
});

export const listMessages = wrap(async (req, res) => {
  const chat = await findChat(req.params.id, req.user._id);
  const filter = { conversation: chat._id };
  if (isId(req.query.before)) filter._id = { $lt: req.query.before };
  const { page, limit, skip } = pagination(req.query, { limit: 30, maxLimit: 50 });
  const docs = await Message.find(filter).sort({ _id: -1 }).skip(skip).limit(limit + 1).populate("sender", "name");
  const hasMore = docs.length > limit;
  res.json({ success: true, page, limit, hasMore, messages: docs.slice(0, limit).reverse().map(toMessage) });
});

export const sendMessage = wrap(async (req, res) => {
  const chat = await findChat(req.params.id, req.user._id);
  if (chat.type === "direct" && chat.members.length < 2) throw new ApiError(400, "This account has been deleted");
  const body = text(req.body?.text, "Message", 1000, 1);
  const message = await Message.create({ conversation: chat._id, sender: req.user._id, text: encryptText(body, chat._id) });
  const inc = {};
  for (const member of chat.members) if (String(member) !== String(req.user._id)) inc[`unread.${member}`] = 1;
  await Conversation.updateOne(
    { _id: chat._id },
    { lastMessage: { text: encryptText(body.slice(0, 80), chat._id), sender: req.user._id, at: message.createdAt }, $inc: inc }
  );
  await message.populate("sender", "name");
  const payload = toMessage(message);
  emitTo(chat.members, "message", payload);
  res.status(201).json({ success: true, message: payload });
});

export const markRead = wrap(async (req, res) => {
  const chat = await findChat(req.params.id, req.user._id);
  await Conversation.updateOne({ _id: chat._id }, { [`unread.${req.user._id}`]: 0 }, { timestamps: false });
  res.json({ success: true });
});

export const leaveGroup = wrap(async (req, res) => {
  const chat = await findChat(req.params.id, req.user._id);
  if (chat.type !== "group") throw new ApiError(400, "You can only leave group chats");
  await Conversation.updateOne({ _id: chat._id }, { $pull: { members: req.user._id } });
  res.json({ success: true });
});
