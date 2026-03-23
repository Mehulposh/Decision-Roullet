import express      from "express";
import  protect  from "../middleware/authMiddleware.js";
import { getOptions, createOption, updateOption, deleteOption, clearOptions } from "../controller/optionController.js";

const router = express.Router();

router.use(protect); // all option routes require auth

router.get("/",       getOptions);
router.post("/",      createOption);
router.patch("/:id",  updateOption);
router.delete("/:id", deleteOption);
router.delete("/",    clearOptions);

export default router