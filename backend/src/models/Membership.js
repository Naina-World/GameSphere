import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const membershipSchema = new mongoose.Schema(
  {
    community: { type: ObjectId, ref: "Community", required: true },
    user: { type: ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["owner", "member"], default: "member" },
  },
  { timestamps: true }
);
membershipSchema.index({ community: 1, user: 1 }, { unique: true });

export default mongoose.model("Membership", membershipSchema);
