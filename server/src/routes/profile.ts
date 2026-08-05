import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profileController";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Apply auth middleware to all profile routes
router.use(requireAuth as any);

router.get("/", getProfile as any);
router.put("/", updateProfile as any);

export default router;
