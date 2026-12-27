import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import Conversation from "./models/Conversation.js";
import allowedOrigins from "./utils/origins.js";

let io = null;
const online = new Map(); // userId -> number of open tabs

const room = (id) => `user:${id}`;
export const isOnline = (id) => online.has(String(id));
export const emitTo = (userIds, event, payload) => {
  for (const id of userIds) io?.to(room(id)).emit(event, payload);
};

// Closes every open tab of a deleted account
export const disconnectUser = (id) => io?.in(room(id)).disconnectSockets(true);

const readCookie = (header = "", name) => {
  const part = header.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
};

// Online status goes only to people who share a chat with this user
const announce = async (userId, value) => {
  const chats = await Conversation.find({ members: userId }).select("members");
  const others = new Set(chats.flatMap((c) => c.members.map(String)));
  others.delete(userId);
  emitTo(others, "presence", { userId, online: value });
};

export const initSocket = (server) => {
  const origins = allowedOrigins();
  io = new Server(server, {
    cors: { origin: origins, credentials: true },
    // Blocks other websites from opening a socket with the user's cookie
    allowRequest: (req, done) => done(null, !req.headers.origin || origins.includes(req.headers.origin)),
    maxHttpBufferSize: 10 * 1024,
  });

  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "token");
      const { id, iat } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
      const user = await User.findById(id).select("isBanned role passwordChangedAt");
      if (user?.passwordChangedAt && iat < Math.floor(user.passwordChangedAt / 1000)) throw new Error("old session");
      if (!user || (user.isBanned && user.role !== "admin")) throw new Error("no user");
      socket.userId = String(id);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  // The server only pushes events. Messages are sent through the REST API, which validates them.
  io.on("connection", (socket) => {
    const id = socket.userId;
    socket.join(room(id));
    online.set(id, (online.get(id) || 0) + 1);
    if (online.get(id) === 1) announce(id, true).catch(console.error);

    socket.on("disconnect", () => {
      const left = (online.get(id) || 1) - 1;
      if (left > 0) return online.set(id, left);
      online.delete(id);
      announce(id, false).catch(console.error);
    });
  });
  return io;
};
