import { Router } from "express";
import { getAllCategories } from "../controllers/categoryController.js";




const router = Router();

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get("/all", getAllCategories);

/**
 * 
 * 
 * POSTS
 * 
 * 
 */


/**
 * 
 * 
 * PUTS 
 * 
 * 
 */


export default router;