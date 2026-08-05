import { Request, Response, NextFunction } from "express";
import { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "../utils/supabase";

export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: string;
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Access denied. Invalid token format." });
    }

    // Verify token using the Admin client to check authenticity with Supabase Auth
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: "Access denied. Invalid or expired token." });
    }

    // Attach user and token to the request context
    req.user = user;
    req.token = token;

    next();
  } catch (error: any) {
    console.error("Auth Middleware Error:", error.message);
    res.status(500).json({ error: "Internal Server Error during authentication." });
  }
};
