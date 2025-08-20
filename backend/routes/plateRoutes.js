import { Router } from "express";
import { insertEntry } from "../controllers/plateController.js";


const router = Router();

/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/", insertEntry);


export default router;