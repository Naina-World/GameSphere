
import mongoose from "mongoose";

const gameSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    genre: [{
      type: String,
    }],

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

    cover: {
      type: String,
      default: "",
    },

    developer: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Game = mongoose.model("Game", gameSchema);

export default Game;
