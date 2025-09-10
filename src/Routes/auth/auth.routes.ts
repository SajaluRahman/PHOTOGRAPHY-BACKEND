import { Router } from "express";
import { register, login, updateUser, verifyToken } from "../../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.put("/update", verifyToken, updateUser);

export default router;