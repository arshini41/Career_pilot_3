import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { getSupabaseUserClient } from "../utils/supabase";
import { ProfileSchema } from "../validation/schemas";

/**
 * Retrieve the current user's profile.
 */
export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const supabase = getSupabaseUserClient(req.token!);
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", req.user!.id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Record not found
        return res.status(200).json({ onboarding_completed: false });
      }
      throw error;
    }

    return res.status(200).json(profile);
  } catch (error: any) {
    console.error("GET Profile Error:", error.message);
    return res.status(500).json({ error: "Failed to retrieve profile information." });
  }
};

/**
 * Create or update the current user's profile (Onboarding/Settings).
 */
export const updateProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = ProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid profile data", details: parsed.error.format() });
    }

    const body = parsed.data;
    const supabase = getSupabaseUserClient(req.token!);

    const { data: profile, error } = await supabase
      .from("profiles")
      .upsert({
        id: req.user!.id,
        full_name: body.fullName,
        email: req.user!.email,
        university: body.university,
        current_year: body.currentYear,
        target_role: body.targetRole,
        experience_level: body.experienceLevel,
        preferred_difficulty: body.preferredDifficulty,
        known_technologies: body.knownTechnologies,
        weak_technologies: body.weakTechnologies,
        daily_preparation_minutes: body.dailyPreparationMinutes,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return res.status(200).json(profile);
  } catch (error: any) {
    console.error("PUT Profile Error:", error.message);
    return res.status(500).json({ error: "Failed to update profile information." });
  }
};
