import { Router } from "express";
import {
  createStudyPlan,
  getStudyPlans,
  getStudyPlanDetails
} from "../controllers/studyPlanController";
import { requireAuth } from "../middleware/auth";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();

router.use(requireAuth as any);

router.post("/", aiLimiter, createStudyPlan as any);
router.get("/", getStudyPlans as any);
router.get("/:id", getStudyPlanDetails as any);

export default router;
