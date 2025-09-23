import { Router } from "express";
import { getEntryReport, getExitReport, getTransactionReport } from "../controllers/reportController.js";

const router = Router();

/**
 * 
 * 
 * GETS 
 * 
 * 
 */

router.get("/entry", getEntryReport);
router.get("/exit", getExitReport);
router.get("/transaction", getTransactionReport);


export default router;