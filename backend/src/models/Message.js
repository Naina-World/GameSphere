import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    conversation: { type: ObjectId, ref: "Conversation", required: true },
    sender: { type: ObjectId, ref: "User", required: true },
    text: { type: String, required: true }, // encrypted; length is checked in chatController
  },
  { timestamps: true }
);
schema.index({ conversation: 1, _id: -1 });

export default mongoose.model("Message", schema);
