import mongoose from "mongoose";
// GET /api/health
const getHealth = (req, res) => {
  res.json({
    success: true,
    server: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    dbName: mongoose.connection.name,
    timestamp: new Date().toISOString(),
  });
};

export default getHealth