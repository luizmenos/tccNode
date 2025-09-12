import { Router } from "express";
import { getEntryReport, getExitReport } from "../controllers/reportController.js";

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
// router.get("/client", getClientReport);


export default router;