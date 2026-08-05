import { Router } from "express";
import {
  startInterview,
  getInterviews,
  getInterviewDetails,
  generateNextQuestion,
  submitAnswer,
  completeInterview
} from "../controllers/interviewController";
import { requireAuth } from "../middleware/auth";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();

router.use(requireAuth as any);

router.post("/start", aiLimiter, startInterview as any);
router.get("/", getInterviews as any);
router.get("/:id", getInterviewDetails as any);
router.post("/:id/question", aiLimiter, generateNextQuestion as any);
router.post("/:id/answer", aiLimiter, submitAnswer as any);
router.post("/:id/complete", aiLimiter, completeInterview as any);

export default router;
