import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { getSupabaseUserClient } from "../utils/supabase";

/**
 * Retrieve aggregates and history for the dashboard view.
 */
export const getDashboardStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const supabase = getSupabaseUserClient(req.token!);

    // 1. Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", req.user!.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      throw profileError;
    }

    // If profile doesn't exist, onboarding is incomplete
    if (!profile || !profile.onboarding_completed) {
      return res.status(200).json({ onboarding_completed: false });
    }

    // 2. Fetch all interview sessions
    const { data: sessions, error: sessionsError } = await supabase
      .from("interview_sessions")
      .select("id, target_role, interview_type, topic, difficulty, overall_score, status, started_at, completed_at")
      .eq("user_id", req.user!.id)
      .order("created_at", { ascending: false });

    if (sessionsError) throw sessionsError;

    // 3. Fetch progress stats
    const { data: progressList, error: progressError } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", req.user!.id);

    if (progressError) throw progressError;

    // 4. Calculate aggregates
    const completedSessions = sessions.filter(s => s.status === "completed");
    const totalCompleted = completedSessions.length;

    let averageScore = 0;
    let bestScore = 0;

    if (totalCompleted > 0) {
      const scores = completedSessions.map(s => Number(s.overall_score || 0));
      const totalScoreSum = scores.reduce((sum, score) => sum + score, 0);
      averageScore = Math.round((totalScoreSum / totalCompleted) * 10) / 10;
      bestScore = Math.max(...scores);
    }

    return res.status(200).json({
      onboarding_completed: true,
      profile: {
        fullName: profile.full_name,
        targetRole: profile.target_role,
        weakTechnologies: profile.weak_technologies || [],
        knownTechnologies: profile.known_technologies || [],
        dailyPreparationMinutes: profile.daily_preparation_minutes || 60,
      },
      stats: {
        totalSessions: sessions.length,
        completedSessions: totalCompleted,
        averageScore,
        bestScore,
      },
      recentSessions: sessions.slice(0, 5),
      progress: progressList || [],
    });
  } catch (error: any) {
    console.error("GET Dashboard Stats Error:", error.message);
    return res.status(500).json({ error: "Failed to load dashboard metrics." });
  }
};
