import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth as any);

router.get("/", getDashboardStats as any);

export default router;
