import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();

// Security Headers
app.use(helmet());

// CORS configuration
const allowedOrigins = [process.env.CLIENT_URL || "http://localhost:5173"];
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg = "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// Body Parser
app.use(express.json());

// Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: "Too many requests from this IP, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", globalLimiter);


// Basic Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", time: new Date() });
});

// Import and use routes
import profileRouter from "./routes/profile";
import dashboardRouter from "./routes/dashboard";
import interviewRouter from "./routes/interview";
import studyPlanRouter from "./routes/studyPlan";
import progressRouter from "./routes/progress";

app.use("/api/profile", profileRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/interviews", interviewRouter);
app.use("/api/study-plans", studyPlanRouter);
app.use("/api/progress", progressRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled Error:", err.message);
  // Never expose stack traces to client in production
  const errorMsg = process.env.NODE_ENV === "production" ? "Internal Server Error" : err.message;
  res.status(err.status || 500).json({ error: errorMsg });
});

export default app;
