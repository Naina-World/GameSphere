import mongoose from "mongoose";
import ApiError from "./ApiError.js";
import Game from "../models/Game.js";

export const PAGE_SIZE = 10;
export const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
export const getPage = (req) => Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 1000);
export const isId = (v) => typeof v === "string" && mongoose.isValidObjectId(v);
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const like = (v) => ({ $regex: escapeRegex(v.trim().slice(0, 30)), $options: "i" });

export const text = (value, name, max, min = 0) => {
  const clean = typeof value === "string" ? value.trim() : value === undefined ? "" : null;
  if (clean === null || clean.length < min || clean.length > max) throw new ApiError(400, `${name} must be ${min}-${max} characters`);
  return clean;
};

export const whole = (value, name, min, max) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw new ApiError(400, `${name} must be from ${min} to ${max}`);
  return n;
};

export const requireGame = async (id) => {
  if (!isId(id) || !(await Game.exists({ _id: id, isActive: true }))) throw new ApiError(400, "Choose a game");
  return id;
};
