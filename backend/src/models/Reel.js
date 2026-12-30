import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true, index: true },
    video: { type: String, required: true },
    caption: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { timestamps: true }
);
schema.index({ createdAt: -1 });

export default mongoose.model("Reel", schema);
