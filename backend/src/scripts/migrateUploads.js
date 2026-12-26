// Run once from the backend folder: node src/scripts/migrateUploads.js
import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { saveImage } from "../utils/imageFiles.js";

const migrate = async (Model, field, folder) => {
  const docs = await Model.find({ [field]: /^\/uploads\// }).select(field);
  for (const doc of docs) {
    try {
      const url = await saveImage(await fs.readFile(path.join(process.cwd(), doc[field])), folder);
      await Model.updateOne({ _id: doc._id }, { [field]: url }, { timestamps: false });
      console.log("Moved", doc[field]);
    } catch (error) {
      console.error("Skipped", doc[field], "-", error.message);
    }
  }
};

await connectDB();
await migrate(User, "avatar", "avatars");
await migrate(User, "coverImage", "covers");
await migrate(Post, "image", "posts");
await mongoose.disconnect();
