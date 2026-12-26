import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true },
    actor: { type: ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["follow", "follow_request", "follow_accept", "community_add", "like", "comment", "squad_request", "squad_answer", "event_register", "event_cancelled"], required: true },
    target: { type: ObjectId },
    detail: { type: String },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
schema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Notification", schema);
