import { Router } from "express";
import { getCreditsByPlate, getAllClients, getClientsStats, insertClient, insertClientPlates, reduceCredits} from "../controllers/clientController.js";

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

// router.put("/:id", updateClient);
router.put("/reduceCredits/:cpf", reduceCredits);

export default router;