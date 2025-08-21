import { Router } from "express";
import { getCreditsByPlate } from "../controllers/clientController.js";



const router = Router();

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get("/:plate/credits", getCreditsByPlate);


/**
 * 
 * 
 * POSTS
 * 
 * 
 */

// router.post("/", insertClient);

/**
 * 
 * 
 * PUTS 
 * 
 * 
 */

// router.put("/:id", updateClient);
// router.put("/reduceCredits/:cpf", reduceCredits);

export default router;