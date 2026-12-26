import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 60 },
    description: { type: String, maxlength: 300, default: "" },
    game: { type: ObjectId, ref: "Game", required: true, index: true },
    type: { type: String, enum: ["scrim", "tournament", "meetup"], required: true },
    startsAt: { type: Date, required: true, index: true },
    host: { type: ObjectId, ref: "User", required: true },
    capacity: { type: Number, required: true, min: 2, max: 500 },
    attendees: [{ type: ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Event", schema);
