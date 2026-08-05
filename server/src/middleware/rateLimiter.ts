import rateLimit from "express-rate-limit";

// Rate limiter specifically for AI generation endpoints
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15, // Limit each IP to 15 requests per minute
  message: { error: "AI generation rate limit reached. Please wait a minute before requesting another question or evaluation." },
  standardHeaders: true,
  legacyHeaders: false,
});
