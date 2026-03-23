import dotenv from 'dotenv'
import express      from "express";
import mongoose     from "mongoose";
import cors         from "cors";
// import cookieParser from "cookie-parser";

import authRoutes      from "./routes/authRoutes.js";
import optionRoutes    from "./routes/optionRoutes.js";
import spinRoutes      from "./routes/spinRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import healthRoutes    from "./routes/healthRoutes.js";

dotenv.config()


const app = express();
const PORT      = process.env.PORT       || 3001;
const MONGO_URI = process.env.MONGO_URI  || "mongodb://localhost:27017/decision-roulette";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use("/api/auth",      authRoutes);      // public
app.use("/api/options",   optionRoutes);    // protected
app.use("/api/spins",     spinRoutes);      // protected
app.use("/api/analytics", analyticsRoutes); // protected
app.use("/api/health",    healthRoutes);    // public

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ── MongoDB connection + server start ─────────────────────────────────────────
async function start() {
  if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
    console.error("❌  JWT_SECRET and JWT_REFRESH_SECRET must be set in .env");
    process.exit(1);
  }

  try {
    console.log("⏳  Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`✅  MongoDB connected → ${mongoose.connection.name}`);

    app.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
      console.log(`📡  Accepting requests from ${CLIENT_URL}`);
    });
  } catch (err) {
    console.error("❌  Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

mongoose.connection.on("disconnected", () => console.warn("⚠️  MongoDB disconnected"));
mongoose.connection.on("reconnected",  () => console.log("🔄  MongoDB reconnected"));

start();