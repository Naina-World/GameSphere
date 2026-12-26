
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Basic information
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    // Password reset. Only a hash of the emailed token is stored.
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    // Sign-ins older than this stop working
    passwordChangedAt: { type: Date },

    // Account information
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isBanned: { type: Boolean, default: false, index: true },
    bannedAt: { type: Date, default: null },
    banReason: { type: String, maxlength: 300, default: "" },

    avatar: {
      type: String,
      default: "",
    },

    coverImage: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      maxlength: 300,
      default: "",
    },

    // Gaming information
    games: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Game",
      },
    ],

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    isPrivate: { type: Boolean, default: false },
    followRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],

    // Gaming preferences
    gamingProfile: {
      platforms: [{
        type: String,
        enum: [
          "PC",
          "PlayStation",
          "Xbox",
          "Nintendo Switch",
          "Android",
          "iOS",
        ],
      }],

      preferredRoles: [{
        type: String,
        trim: true,
      }],

      preferredRegion: {
        type: String,
        default: "",
      },

      preferredLanguages: [{
        type: String,
        trim: true,
      }],

      playStyle: {
        type: String,
        enum: [
          "Casual",
          "Competitive",
          "Both",
        ],
        default: "Both",
      },
    },

    // Legal agreement
    termsAccepted: {
      type: Boolean,
      required: true,
      default: false,
    },

    termsAcceptedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;

