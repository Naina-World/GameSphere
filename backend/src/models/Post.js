import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const postSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: "User", required: true, index: true },
    text: { type: String, trim: true, maxlength: 500, default: "" },
    image: { type: String, default: "" },
    game: { type: ObjectId, ref: "Game", default: null },
    community: { type: ObjectId, ref: "Community", default: null, index: true },
    poll: {
      options: [{ _id: false, text: { type: String, maxlength: 60 }, votes: [{ type: ObjectId, ref: "User" }] }],
    },
    likes: [{ type: ObjectId, ref: "User" }],
    commentsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);
postSchema.index({ createdAt: -1 });

export default mongoose.model("Post", postSchema);
