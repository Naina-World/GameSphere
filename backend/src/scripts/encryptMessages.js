// Run once to encrypt messages saved before encryption was added. Safe to run again.
// From the backend folder: node src/scripts/encryptMessages.js
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import { checkMessageKey, encryptText, isEncrypted } from "../utils/messageCrypto.js";

checkMessageKey();
await connectDB();

let messages = 0;
for await (const m of Message.find().select("conversation text").lean().cursor()) {
  if (isEncrypted(m.text)) continue;
  await Message.collection.updateOne({ _id: m._id }, { $set: { text: encryptText(m.text, m.conversation) } });
  messages += 1;
}

let previews = 0;
for await (const c of Conversation.find({ "lastMessage.text": { $exists: true } }).select("lastMessage").lean().cursor()) {
  const value = c.lastMessage?.text;
  if (!value || isEncrypted(value)) continue;
  await Conversation.collection.updateOne({ _id: c._id }, { $set: { "lastMessage.text": encryptText(value, c._id) } });
  previews += 1;
}

console.log(`Encrypted ${messages} messages and ${previews} chat previews`);
await mongoose.disconnect();
