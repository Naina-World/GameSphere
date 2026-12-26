
import ApiError from "../utils/ApiError.js";

// REGISTER VALIDATION
export const validateRegister = (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) throw new ApiError(400, "Invalid request body");
    const {
      displayName,
      username,
      email,
      password,
      games,
      termsAccepted,
    } = req.body;

    if (
      typeof displayName !== "string" ||
      displayName.trim().length < 2 ||
      displayName.trim().length > 40
    ) {
      throw new ApiError(
        400,
        "Display name must be 2-40 characters"
      );
    }

    if (
      typeof username !== "string" ||
      !/^[a-zA-Z0-9._-]{3,20}$/.test(username.trim())
    ) {
      throw new ApiError(
        400,
        "Username must be 3-20 characters and contain only letters, numbers, dots, underscores or hyphens"
      );
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254
    ) {
      throw new ApiError(400, "Please enter a valid email");
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password) > 72
    ) {
      throw new ApiError(
        400,
        "Password must be 8-72 characters"
      );
    }

    if (!Array.isArray(games)) {
      throw new ApiError(400, "Games must be an array");
    }

    if (
      !games.every(
        (game) =>
          typeof game === "string" &&
          game.trim().length > 0
      )
    ) {
      throw new ApiError(
        400,
        "Each game must be a valid name or ID"
      );
    }

    const normalizedGames = games.map((game) =>
      game.trim().toLowerCase()
    );

    if (
      new Set(normalizedGames).size !==
      normalizedGames.length
    ) {
      throw new ApiError(400, "Duplicate games are not allowed");
    }

    if (termsAccepted !== true) {
      throw new ApiError(
        400,
        "You must accept the Terms and Community guidelines"
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};


// LOGIN VALIDATION
export const validateLogin = (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) throw new ApiError(400, "Invalid request body");
    const { email, password } = req.body;

    // The "email" field also accepts a username
    if (typeof email !== "string" || !email.trim() || email.length > 254) {
      throw new ApiError(400, "Enter your email or username");
    }

    if (
      typeof password !== "string" ||
      password.length === 0
    ) {
      throw new ApiError(400, "Password is required");
    }

    next();
  } catch (error) {
    next(error);
  }
};



