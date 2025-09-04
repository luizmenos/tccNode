import { Router } from "express";
import { insertEntry, insertExit, saveImage, updateExit } from "../controllers/plateController.js";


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
router.post("/image", saveImage);

/**
 * 
 * 
 * PUTS
 * 
 * 
 */

router.put('/updateExit/:id', updateExit);

export default router;