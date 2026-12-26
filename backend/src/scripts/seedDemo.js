import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Game from "../models/Game.js";
import Post from "../models/Post.js";
import Community from "../models/Community.js";
import Membership from "../models/Membership.js";
import Event from "../models/Event.js";

const gamesSeed = [
  { name: "Valorant", slug: "valorant", genre: ["Tactical Shooter"], platforms: ["PC"], developer: "Riot Games" },
  { name: "BGMI", slug: "bgmi", genre: ["Battle Royale"], platforms: ["Android", "iOS"], developer: "Krafton" },
  { name: "Counter-Strike 2", slug: "counter-strike-2", genre: ["Tactical Shooter"], platforms: ["PC"], developer: "Valve" },
  { name: "Apex Legends", slug: "apex-legends", genre: ["Battle Royale"], platforms: ["PC", "PlayStation", "Xbox"], developer: "Respawn Entertainment" },
  { name: "Free Fire", slug: "free-fire", genre: ["Battle Royale"], platforms: ["Android", "iOS"], developer: "Garena" },
  { name: "Minecraft", slug: "minecraft", genre: ["Sandbox"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"], developer: "Mojang" },
  { name: "Fortnite", slug: "fortnite", genre: ["Battle Royale"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"], developer: "Epic Games" },
  { name: "Call of Duty: Warzone", slug: "call-of-duty-warzone", genre: ["Battle Royale"], platforms: ["PC", "PlayStation", "Xbox"], developer: "Activision" },
];

async function upsertAccount({ email, password, name, username, role, games = [] }) {
  if (!email || !password) throw new Error(`Set credentials for the ${role} seed account in backend/.env`);
  const passwordHash = await bcrypt.hash(password, 12);
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: { name, username, passwordHash, role, games, termsAccepted: true, termsAcceptedAt: new Date() }, $setOnInsert: { bio: "Ready to squad up." } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
}

async function seed() {
  await connectDB();
  try {
    const games = await Promise.all(gamesSeed.map((game) => Game.findOneAndUpdate(
      { slug: game.slug }, { $set: { ...game, isActive: true } }, { upsert: true, new: true, runValidators: true }
    )));
    const admin = await upsertAccount({ email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, name: "GameSphere Admin", username: "gamesphere.admin", role: "admin", games: [games[0]._id] });
    const player = await upsertAccount({ email: process.env.SEED_USER_EMAIL, password: process.env.SEED_USER_PASSWORD, name: "Demo Player", username: "demo.player", role: "user", games: [games[0]._id, games[1]._id] });

    const community = await Community.findOneAndUpdate(
      { name: "Valorant Squad Hub" },
      { $set: { game: games[0]._id, owner: admin._id, description: "Find teammates, share strategies and plan scrims." }, $setOnInsert: { membersCount: 1 } },
      { upsert: true, new: true, runValidators: true }
    );
    await Membership.updateOne({ community: community._id, user: admin._id }, { $setOnInsert: { role: "owner" } }, { upsert: true });
    await Membership.updateOne({ community: community._id, user: player._id }, { $setOnInsert: { role: "member" } }, { upsert: true });
    await Community.updateOne({ _id: community._id }, { $set: { membersCount: await Membership.countDocuments({ community: community._id }) } });

    await Post.updateOne(
      { author: player._id, text: "Looking for teammates for ranked matches!" },
      { $setOnInsert: { author: player._id, text: "Looking for teammates for ranked matches!", game: games[0]._id, community: community._id } },
      { upsert: true }
    );
    await Event.updateOne(
      { host: admin._id, title: "Community Custom Scrim" },
      { $setOnInsert: { title: "Community Custom Scrim", description: "A friendly practice event for the community.", game: games[0]._id, type: "scrim", startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), host: admin._id, capacity: 10, attendees: [admin._id] } },
      { upsert: true }
    );

    console.log("Demo data seeded successfully.");
    console.log(`Admin: ${process.env.SEED_ADMIN_EMAIL}`);
    console.log(`Player: ${process.env.SEED_USER_EMAIL}`);
    console.log("Use the passwords configured in your environment; they are not printed.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
