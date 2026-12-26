import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import Game from "../models/Game.js";
import ApiError from "../utils/ApiError.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const resolveGameIds = async (games) => {
  if (!games.length) {
    return [];
  }

  const trimmedInputs = games.map((game) => game.trim());
  const objectIdStrings = [];
  const nameInputs = [];

  for (const value of trimmedInputs) {
    if (mongoose.isValidObjectId(value)) {
      objectIdStrings.push(value);
    } else {
      nameInputs.push(value);
    }
  }

  const filterConditions = [];

  if (objectIdStrings.length > 0) {
    filterConditions.push({
      _id: { $in: [...new Set(objectIdStrings)] },
    });
  }

  if (nameInputs.length > 0) {
    const uniqueLowerNames = [
      ...new Set(nameInputs.map((name) => name.toLowerCase())),
    ];
    filterConditions.push({
      $or: uniqueLowerNames.map((lowerName) => ({
        name: {
          $regex: `^${escapeRegex(lowerName)}$`,
          $options: "i",
        },
      })),
    });
  }

  const foundGames = await Game.find({
    $or: filterConditions,
    isActive: true,
  })
    .select("_id name")
    .lean();

  const gameById = new Map();
  const gameByLowerName = new Map();

  for (const game of foundGames) {
    gameById.set(game._id.toString(), game._id);
    gameByLowerName.set(game.name.trim().toLowerCase(), game._id);
  }

  const resolvedIds = trimmedInputs.map((value) => {
    const matchedId = mongoose.isValidObjectId(value)
      ? gameById.get(value.toLowerCase())
      : gameByLowerName.get(value.toLowerCase());

    if (!matchedId) {
      throw new ApiError(
        400,
        `Game "${value}" does not exist or is inactive`
      );
    }

    return matchedId;
  });

  const uniqueIds = new Set(resolvedIds.map((id) => id.toString()));

  if (uniqueIds.size !== resolvedIds.length) {
    throw new ApiError(400, "Duplicate games are not allowed");
  }

  return resolvedIds;
};

// REGISTER USER
export const registerUser = async (userData) => {
  const {
    displayName,
    username,
    email,
    password,
    games = [],
    termsAccepted,
  } = userData;

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const [existingEmail, existingUsername, gameIds] = await Promise.all([
    User.findOne({ email: normalizedEmail }).select("_id").lean(),
    User.findOne({ username: normalizedUsername }).select("_id").lean(),
    resolveGameIds(games),
  ]);

  if (existingEmail) {
    throw new ApiError(409, "Email already registered");
  }

  if (existingUsername) {
    throw new ApiError(409, "Username already taken");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: displayName.trim(),
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    games: gameIds,
    termsAccepted,
    termsAcceptedAt: new Date(),
  });

  return user;
};

// LOGIN USER
export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, "Email or username and password are required");
  }

  // Usernames cannot contain "@", so the two never get mixed up
  const login = email.trim().toLowerCase();
  const user = await User.findOne(
    login.includes("@") ? { email: login } : { username: login }
  ).select("+passwordHash");

  if (!user) {
    throw new ApiError(401, "Invalid email, username or password");
  }

  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid email, username or password");
  }
  if (user.isBanned && user.role !== "admin") {
    throw new ApiError(403, "Your account has been suspended. Contact support if you believe this is a mistake.");
  }

  // Remove password hash before returning user
  user.passwordHash = undefined;

  return user;
};


