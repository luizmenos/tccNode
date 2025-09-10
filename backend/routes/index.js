import { Router } from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import plateRoutes from "./plateRoutes.js";
import clientRoutes from "./clientRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import reportRoutes from "./reportRoutes.js";
import publicRoutes from "./publicRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/plate", plateRoutes);
router.use("/client", clientRoutes);
router.use("/category", categoryRoutes);
router.use("/report", reportRoutes);
router.use("/public", publicRoutes);

export default router;