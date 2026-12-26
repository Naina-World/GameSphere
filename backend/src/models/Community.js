import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const communitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 40 },
    game: { type: ObjectId, ref: "Game", required: true, index: true },
    owner: { type: ObjectId, ref: "User", required: true },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    membersCount: { type: Number, default: 1 },
  },
  { timestamps: true }
);
// Names are unique regardless of capital letters
communitySchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

export default mongoose.model("Community", communitySchema);
