import express  from "express";
import { register, login, refresh, logout, me } from "../controller/authController.js";
import  protect  from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login",    login);
router.post("/refresh",  refresh);
router.post("/logout",   logout);
router.get( "/me",       protect, me);

export default router;