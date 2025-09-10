import { Router } from "express";
import { getVacancies, getVacancyForecast } from "../controllers/publicController.js";


const router = Router();

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get('/vacancy', getVacancies);
router.get('/forecast', getVacancyForecast);

export default router;