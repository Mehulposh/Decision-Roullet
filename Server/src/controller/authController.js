import  jwt  from "jsonwebtoken";
import  User  from "../model/userModel.js";

const ACCESS_TTL  = "15m";
const REFRESH_TTL = "7d";

// ── Token helpers ──────────────────────────────────────────────────────────────
const signAccess = (userId) =>
  jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: ACCESS_TTL });

const signRefresh = (userId) =>
  jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });

const setRefreshCookie = (res, token) =>
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });

// ── POST /api/auth/register ───────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: "username, email, and password are required" });
    }

    // Check for duplicates explicitly for cleaner error messages
    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existing) {
      const field = existing.email === email.toLowerCase() ? "email" : "username";
      return res.status(409).json({ success: false, message: `That ${field} is already taken` });
    }

    const user = await User.create({ username, email, password });

    const accessToken  = signAccess(user._id);
    const refreshToken = signRefresh(user._id);

    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      data: { user: user.toPublic(), accessToken },
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const msg = Object.values(err.errors)[0].message;
      return res.status(400).json({ success: false, message: msg });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/login ───────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "email and password are required" });
    }

    // Explicitly select password since it has select: false on the schema
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const accessToken  = signAccess(user._id);
    const refreshToken = signRefresh(user._id);

    setRefreshCookie(res, refreshToken);

    res.json({
      success: true,
      data: { user: user.toPublic(), accessToken },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/refresh ─────────────────────────────────────────────────────
const refresh = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "No refresh token" });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: "Refresh token expired or invalid" });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    const accessToken  = signAccess(user._id);
    const refreshToken = signRefresh(user._id);  // rotate refresh token

    setRefreshCookie(res, refreshToken);

    res.json({ success: true, data: { accessToken } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/logout ──────────────────────────────────────────────────────
const logout = (req, res) => {
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
  });

  res.json({ success: true, message: "Logged out" });
};

// ── GET /api/auth/me ───────────────────────────────────────────────────────────
const me = async (req, res) => {
  // req.user is set by the protect middleware
  res.json({ success: true, data: { user: req.user.toPublic() } });
};

export { register, login, refresh, logout, me };