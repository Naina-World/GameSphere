import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true },
    image: { type: String, required: true },
    isVideo: { type: Boolean, default: false },
    viewers: [{ type: ObjectId, ref: "User" }],
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Story", schema);
