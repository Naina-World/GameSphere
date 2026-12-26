import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const reportSchema = new mongoose.Schema({
  reporter: { type: ObjectId, ref: "User", required: true, index: true },
  targetType: { type: String, enum: ["post", "profile"], required: true, index: true },
  target: { type: ObjectId, required: true, index: true },
  reason: { type: String, required: true, trim: true, maxlength: 500 },
  status: { type: String, enum: ["open", "resolved"], default: "open", index: true },
  resolvedBy: { type: ObjectId, ref: "User", default: null },
  resolvedAt: { type: Date, default: null },
}, { timestamps: true });

reportSchema.index({ reporter: 1, targetType: 1, target: 1, status: 1 });
export default mongoose.model("Report", reportSchema);
