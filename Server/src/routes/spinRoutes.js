import express      from "express";
import  protect  from "../middleware/authMiddleware.js";
import { createSpin, getSpins, clearSpins } from "../controller/spinController.js";

const router = express.Router();

router.use(protect);

router.post("/",   createSpin);
router.get("/",    getSpins);
router.delete("/", clearSpins);

export default router;