import User from "../models/User.js";

const has = (list, id) => list.some((x) => String(x) === String(id));

// Public accounts, your own, accounts you follow, and everything for admins
export const canSee = (user, me) =>
  !user.isPrivate || me.role === "admin" || String(user._id) === String(me._id) || has(me.following, user._id);

// Authors whose posts must be hidden from this user
export const hiddenAuthors = (me) =>
  me.role === "admin" ? [] : User.find({ isPrivate: true, _id: { $nin: [me._id, ...me.following] } }).distinct("_id");
