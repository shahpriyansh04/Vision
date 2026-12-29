// Settings that must be right before the server starts.
const production = process.env.NODE_ENV === "production";

if (production && !process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required in production.");
  process.exit(1);
}
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is required. See backend/.env.example.");
  process.exit(1);
}

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

module.exports = {
  jwtSecret: process.env.JWT_SECRET || "local-development-only",
  jwtLifetime: process.env.JWT_LIFETIME || "7d",
  // Without a list, only a web app on this machine may call the server.
  corsOrigin: allowedOrigins.length ? allowedOrigins : [/^http:\/\/(localhost|127\.0\.0\.1):\d+$/],
};
