import { Router } from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import plateRoutes from "./plateRoutes.js";
import clientRoutes from "./clientRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/plate", plateRoutes);
router.use("/client", clientRoutes);

export default router;