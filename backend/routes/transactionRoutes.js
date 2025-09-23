import { Router } from "express";
import { insertTransaction } from "../controllers/transactionController.js";

const router = Router();

/**
 * 
 * 
 * POST 
 * 
 * 
 */

router.post("/", insertTransaction);


export default router;