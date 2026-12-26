import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    type: { type: String, enum: ["direct", "group"], required: true },
    name: { type: String, trim: true, maxlength: 40, default: "" },
    members: [{ type: ObjectId, ref: "User" }],
    // Stops two direct chats being created for the same pair
    directKey: { type: String, unique: true, sparse: true },
    lastMessage: { text: String, sender: { type: ObjectId, ref: "User" }, at: Date },
    unread: { type: Map, of: Number, default: {} },
  },
  { timestamps: true }
);
schema.index({ members: 1, updatedAt: -1 });

export default mongoose.model("Conversation", schema);
