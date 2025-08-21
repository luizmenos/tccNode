import { Router } from "express";



const router = Router();

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get("/:plate/credits", getCredits);


/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/", insertClient);

/**
 * 
 * 
 * PUTS 
 * 
 * 
 */

router.put("/:id", updateClient);

export default router;