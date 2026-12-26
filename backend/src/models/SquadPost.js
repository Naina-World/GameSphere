import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true },
    game: { type: ObjectId, ref: "Game", required: true, index: true },
    role: { type: String, required: true, maxlength: 30 },
    rank: { type: String, maxlength: 30, default: "" },
    description: { type: String, maxlength: 300, default: "" },
    slots: { type: Number, required: true, min: 0, max: 10 },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    requests: [{ _id: false, user: { type: ObjectId, ref: "User" }, status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" } }],
  },
  { timestamps: true }
);

export default mongoose.model("SquadPost", schema);
