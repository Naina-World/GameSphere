// One list for both the REST API and Socket.IO, so they can never disagree
const allowedOrigins = () =>
  (process.env.CLIENT_URL || "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

export default allowedOrigins;
