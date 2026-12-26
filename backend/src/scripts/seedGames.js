import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Game from "../models/Game.js";

const games = [
  // Original 7 games
  { name: "Valorant", slug: "valorant", genre: ["Tactical shooter"], platforms: ["PC"] },
  { name: "Minecraft", slug: "minecraft", genre: ["Sandbox"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"] },
  { name: "BGMI", slug: "bgmi", genre: ["Battle royale"], platforms: ["Android", "iOS"] },
  { name: "Fortnite", slug: "fortnite", genre: ["Battle royale"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android"] },
  { name: "Apex Legends", slug: "apex-legends", genre: ["Battle royale"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Counter-Strike 2", slug: "counter-strike-2", genre: ["Tactical shooter"], platforms: ["PC"] },
  { name: "Free Fire", slug: "free-fire", genre: ["Battle royale"], platforms: ["Android", "iOS"] },

  // 50 additional popular games
  { name: "Free Fire MAX", slug: "free-fire-max", genre: ["Battle royale"], platforms: ["Android", "iOS"] },
  { name: "Call of Duty: Mobile", slug: "call-of-duty-mobile", genre: ["First-person shooter", "Battle royale"], platforms: ["Android", "iOS"] },
  { name: "Call of Duty: Warzone", slug: "call-of-duty-warzone", genre: ["Battle royale"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Grand Theft Auto V", slug: "grand-theft-auto-v", genre: ["Action-adventure"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Roblox", slug: "roblox", genre: ["Sandbox", "Platformer"], platforms: ["PC", "PlayStation", "Xbox", "Android", "iOS"] },
  { name: "League of Legends", slug: "league-of-legends", genre: ["MOBA"], platforms: ["PC"] },
  { name: "Dota 2", slug: "dota-2", genre: ["MOBA"], platforms: ["PC"] },
  { name: "Rocket League", slug: "rocket-league", genre: ["Sports", "Action"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "EA Sports FC 26", slug: "ea-sports-fc-26", genre: ["Sports"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "EA Sports FC Mobile", slug: "ea-sports-fc-mobile", genre: ["Sports"], platforms: ["Android", "iOS"] },
  { name: "eFootball", slug: "efootball", genre: ["Sports"], platforms: ["PC", "PlayStation", "Xbox", "Android", "iOS"] },
  { name: "PUBG: Battlegrounds", slug: "pubg-battlegrounds", genre: ["Battle royale"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "PUBG Mobile", slug: "pubg-mobile", genre: ["Battle royale"], platforms: ["Android", "iOS"] },
  { name: "Overwatch 2", slug: "overwatch-2", genre: ["Hero shooter"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Tom Clancy's Rainbow Six Siege", slug: "rainbow-six-siege", genre: ["Tactical shooter"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Genshin Impact", slug: "genshin-impact", genre: ["Action RPG"], platforms: ["PC", "PlayStation", "Xbox", "Android", "iOS"] },
  { name: "Honkai: Star Rail", slug: "honkai-star-rail", genre: ["Turn-based RPG"], platforms: ["PC", "PlayStation", "Android", "iOS"] },
  { name: "Wuthering Waves", slug: "wuthering-waves", genre: ["Action RPG"], platforms: ["PC", "PlayStation", "Android", "iOS"] },
  { name: "Mobile Legends: Bang Bang", slug: "mobile-legends-bang-bang", genre: ["MOBA"], platforms: ["Android", "iOS"] },
  { name: "Honor of Kings", slug: "honor-of-kings", genre: ["MOBA"], platforms: ["Android", "iOS"] },
  { name: "Brawl Stars", slug: "brawl-stars", genre: ["Brawler", "Shooter"], platforms: ["Android", "iOS"] },
  { name: "Clash Royale", slug: "clash-royale", genre: ["Strategy", "Card"], platforms: ["Android", "iOS"] },
  { name: "Clash of Clans", slug: "clash-of-clans", genre: ["Strategy"], platforms: ["Android", "iOS"] },
  { name: "Among Us", slug: "among-us", genre: ["Party", "Social deduction"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"] },
  { name: "Fall Guys", slug: "fall-guys", genre: ["Battle royale", "Party"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Stumble Guys", slug: "stumble-guys", genre: ["Battle royale", "Party"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"] },
  { name: "Helldivers 2", slug: "helldivers-2", genre: ["Co-op shooter"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Dead by Daylight", slug: "dead-by-daylight", genre: ["Survival horror"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Phasmophobia", slug: "phasmophobia", genre: ["Horror", "Co-op"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Sea of Thieves", slug: "sea-of-thieves", genre: ["Action-adventure"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Rust", slug: "rust", genre: ["Survival"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "ARK: Survival Ascended", slug: "ark-survival-ascended", genre: ["Survival"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Terraria", slug: "terraria", genre: ["Sandbox", "Action-adventure"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"] },
  { name: "Stardew Valley", slug: "stardew-valley", genre: ["Simulation", "RPG"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Android", "iOS"] },
  { name: "Forza Horizon 5", slug: "forza-horizon-5", genre: ["Racing"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Assetto Corsa Competizione", slug: "assetto-corsa-competizione", genre: ["Racing"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Diablo IV", slug: "diablo-iv", genre: ["Action RPG"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Path of Exile 2", slug: "path-of-exile-2", genre: ["Action RPG"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Destiny 2", slug: "destiny-2", genre: ["Shooter", "MMO"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Warframe", slug: "warframe", genre: ["Action", "Shooter"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Final Fantasy XIV", slug: "final-fantasy-xiv", genre: ["MMORPG"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "World of Warcraft", slug: "world-of-warcraft", genre: ["MMORPG"], platforms: ["PC"] },
  { name: "Monster Hunter Wilds", slug: "monster-hunter-wilds", genre: ["Action RPG"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Street Fighter 6", slug: "street-fighter-6", genre: ["Fighting"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Tekken 8", slug: "tekken-8", genre: ["Fighting"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Mortal Kombat 1", slug: "mortal-kombat-1", genre: ["Fighting"], platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch"] },
  { name: "Hearthstone", slug: "hearthstone", genre: ["Card game"], platforms: ["PC", "Android", "iOS"] },
  { name: "Teamfight Tactics", slug: "teamfight-tactics", genre: ["Auto battler"], platforms: ["PC", "Android", "iOS"] },
  { name: "Marvel Rivals", slug: "marvel-rivals", genre: ["Hero shooter"], platforms: ["PC", "PlayStation", "Xbox"] },
  { name: "Palworld", slug: "palworld", genre: ["Survival", "Action-adventure"], platforms: ["PC", "PlayStation", "Xbox"] }
];

const seedGames = async () => {
  try {
    await connectDB();

    const operations = games.map((game) => ({
      updateOne: {
        filter: { slug: game.slug },
        update: { $set: game },
        upsert: true,
        setDefaultsOnInsert: true,
      },
    }));

    await Game.bulkWrite(operations, { ordered: false });

    console.log(`${games.length} games seeded/updated successfully.`);
  } catch (error) {
    console.error("Game seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedGames();
