import { Router } from "express";
import { getRecentEntries, insertEntry, insertExit, saveImage, saveImageExit, updateExit } from "../controllers/plateController.js";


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
router.post("/imageExit", saveImageExit);

/**
 * 
 * 
 * PUTS
 * 
 * 
 */

router.put('/updateExit/:id', updateExit);

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get('/getEntries', getRecentEntries);

export default router;