import { Router } from "express";
import { insertEntry, insertExit, saveImage, saveImageExit, updateExit } from "../controllers/plateController.js";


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
router.post("/image-exit", saveImageExit);

/**
 * 
 * 
 * PUTS
 * 
 * 
 */

router.put('/updateExit/:id', updateExit);

export default router;