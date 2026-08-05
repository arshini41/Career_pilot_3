import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { getSupabaseUserClient } from "../utils/supabase";

/**
 * Retrieve current user progress stats.
 */
export const getProgress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const supabase = getSupabaseUserClient(req.token!);
    const { data: progress, error } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", req.user!.id)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return res.status(200).json(progress);
  } catch (error: any) {
    console.error("GET Progress Error:", error.message);
    return res.status(500).json({ error: "Failed to load progress stats." });
  }
};
