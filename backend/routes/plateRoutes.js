import { Router } from "express";
import { insertEntry, insertExit } from "../controllers/plateController.js";


const router = Router();

/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/", insertEntry);
router.post("/exit", insertExit);


export default router;