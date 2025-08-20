import { Router } from "express";
import { getUser, getUserById, getAllUsers, getUsersStats, insertUser, deactivateUser, activateUser, updateUser } from "../controllers/userController.js";

const router = Router();


/**
 * 
 * 
 * GETS 
 * 
 * 
 */

router.get("/", getUser);
router.get("/all", getAllUsers);
router.get("/stats", getUsersStats);
router.get("/:id", getUserById);

/**
 * 
 * 
 * POSTS
 * 
 * 
 */

router.post("/", insertUser);

/**
 * 
 * 
 * PUTS 
 * 
 * 
 */

router.put("/deactivate/:id", deactivateUser);
router.put("/activate/:id", activateUser);
router.put("/:id", updateUser);

export default router;