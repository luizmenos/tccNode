import { Router } from "express";
import { checkAuth, getTokens, login, logout } from "../controllers/authController.js";

const router = Router();

/**
 * 
 * 
 * GETS 
 * 
 * 
 */

router.get("/check", checkAuth);
router.get("/tokens", getTokens);
router.get("/logout", logout);

/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/login", login);

export default router;