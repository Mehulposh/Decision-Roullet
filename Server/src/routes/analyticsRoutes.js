import express from "express";
import  protect  from "../middleware/authMiddleware.js";
import getAnalytics  from "../controller/analyticsController.js";

const router = express.Router();

router.use(protect);

router.get("/", getAnalytics);

export default router;