import "dotenv/config";
import http from "http";

import app from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from "./socket.js";
import { checkMessageKey } from "./utils/messageCrypto.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    checkMessageKey(); // stop now rather than fail on the first message

    // Connect to MongoDB
    await connectDB();

    // One server for both the REST API and Socket.IO
    const server = http.createServer(app);
    initSocket(server);
    server.listen(PORT, () => console.log(`Game Sphere server running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
