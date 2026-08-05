import { Router } from "express";
import { getProgress } from "../controllers/progressController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth as any);

router.get("/", getProgress as any);

export default router;
