import { Router } from "express";
import { getCreditsByPlate, getAllClients, getClientsStats, insertClient, insertClientPlates, reduceCredits, getClient, updateClient } from "../controllers/clientController.js";

const router = Router();

/**
 * 
 * 
 * GETS
 * 
 * 
 */

router.get("/all", getAllClients);
router.get("/stats", getClientsStats);
router.get("/:identifier/credits", getCreditsByPlate);
router.get("/:id", getClient);

/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/", insertClient);
router.post("/plates/", insertClientPlates);

/**
 * 
 * 
 * PUTS 
 * 
 * 
 */

router.put("/reduceCredits/:cpf", reduceCredits);
router.put("/:id", updateClient);

export default router;