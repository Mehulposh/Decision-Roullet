import  jwt       from "jsonwebtoken";
import   User   from "../model/userModel.js";

// Attach the authenticated user to req.user, or return 401.
const protect = async (req, res, next) => {
  try {
    // Accept token from Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authenticated — no token provided" });
    }

    const token = authHeader.split(" ")[1];

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === "TokenExpiredError"
        ? "Token expired — please refresh"
        : "Invalid token";
      return res.status(401).json({ success: false, message: msg });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export default  protect ;