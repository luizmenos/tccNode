import { Router } from "express";
import { insertEntry, insertExit, updateExit } from "../controllers/plateController.js";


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

/**
 * 
 * 
 * PUTS
 * 
 * 
 */

router.put('/updateExit/:id', updateExit);

export default router;