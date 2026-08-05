import { z } from "zod";

// --- Request Payload Validation Schemas (Zod) ---

export const RegisterSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
});

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const ProfileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  university: z.string().optional(),
  currentYear: z.string().optional(),
  targetRole: z.enum(["Frontend Developer", "Backend Developer", "Full-Stack Developer"]),
  experienceLevel: z.string().min(1, "Experience level is required"),
  preferredDifficulty: z.enum(["Easy", "Medium", "Hard"]),
  knownTechnologies: z.array(z.string()).default([]),
  weakTechnologies: z.array(z.string()).default([]),
  dailyPreparationMinutes: z.number().int().min(15).max(480).default(60),
});

export const InterviewSetupSchema = z.object({
  targetRole: z.enum(["Frontend Developer", "Backend Developer", "Full-Stack Developer"]),
  interviewType: z.enum(["Technical", "HR", "Mixed"]),
  topic: z.string().min(1, "Topic is required"),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  totalQuestions: z.union([z.literal(3), z.literal(5), z.literal(10)]).default(5),
});

export const StudentAnswerSchema = z.object({
  questionId: z.string().uuid("Invalid question ID"),
  studentAnswer: z.string().min(1, "Answer cannot be empty").max(4000, "Answer too long (max 4000 characters)"),
});

// --- Gemini Response Zod Schemas (for validating generated AI data) ---

export const GeminiQuestionResponseSchema = z.object({
  question: z.string().min(1),
  topic: z.string().min(1),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  skill_tested: z.string().min(1),
  expected_points: z.array(z.string()).min(1),
});

export const GeminiEvaluationResponseSchema = z.object({
  score: z.number().min(0).max(10),
  result: z.string().min(1),
  correct_points: z.array(z.string()),
  missing_points: z.array(z.string()),
  incorrect_points: z.array(z.string()),
  technical_feedback: z.string().min(1),
  communication_feedback: z.string().min(1),
  improved_answer: z.string().min(1),
  follow_up_question: z.string().optional(),
  recommended_topic: z.string().min(1),
});

export const GeminiFinalReportResponseSchema = z.object({
  overall_score: z.number().min(0).max(100),
  performance_level: z.string().min(1),
  strong_areas: z.array(z.string()),
  weak_areas: z.array(z.string()),
  technical_summary: z.string().min(1),
  communication_summary: z.string().min(1),
  topics_to_revise: z.array(z.string()).length(3), // Exactly three revision topics required
  next_difficulty: z.enum(["Easy", "Medium", "Hard"]),
  final_message: z.string().min(1),
});

export const GeminiStudyPlanResponseSchema = z.object({
  plan_title: z.string().min(1),
  days: z.array(
    z.object({
      day: z.number().int().min(1).max(7),
      topic: z.string().min(1),
      objective: z.string().min(1),
      learning_activity: z.string().min(1),
      practice_activity: z.string().min(1),
      duration_minutes: z.number().int().min(15),
    })
  ).length(7), // Exactly 7 days
});

// --- Raw JSON Schema Objects for Gemini responseSchema Configuration ---
// (We define them explicitly using the OpenAPI schema standard supported by Gemini API)

export const GeminiQuestionJsonSchema = {
  type: "object",
  properties: {
    question: { type: "string", description: "The interview question presented to the student." },
    topic: { type: "string", description: "Sub-topic of the interview question." },
    difficulty: { type: "string", enum: ["Easy", "Medium", "Hard"], description: "Difficulty level." },
    skill_tested: { type: "string", description: "The specific skill or concept tested by this question." },
    expected_points: {
      type: "array",
      items: { type: "string" },
      description: "Bullet points detailing critical details the candidate's answer should hit for a perfect score. Keep hidden from candidate."
    }
  },
  required: ["question", "topic", "difficulty", "skill_tested", "expected_points"]
};

export const GeminiEvaluationJsonSchema = {
  type: "object",
  properties: {
    score: { type: "number", description: "Score of the answer from 0.0 to 10.0 based on correctness, clarity, and completeness." },
    result: { type: "string", description: "Brief rating name like 'Excellent', 'Good', 'Average', or 'Needs Improvement'." },
    correct_points: { type: "array", items: { type: "string" }, description: "Concepts or points the student correctly mentioned." },
    missing_points: { type: "array", items: { type: "string" }, description: "Important points or keywords from the expected list that were omitted." },
    incorrect_points: { type: "array", items: { type: "string" }, description: "Misunderstandings or inaccurate statements in the student's answer." },
    technical_feedback: { type: "string", description: "Constructive feedback regarding technical correctness and accuracy." },
    communication_feedback: { type: "string", description: "Constructive feedback regarding formatting, structuring, and explanation clarity." },
    improved_answer: { type: "string", description: "A high-quality, professional, interview-ready response that hits all expected points." },
    follow_up_question: { type: "string", description: "Optional relevant follow-up question if appropriate, otherwise empty." },
    recommended_topic: { type: "string", description: "The single specific sub-topic the student should revise to improve." }
  },
  required: [
    "score", "result", "correct_points", "missing_points", "incorrect_points",
    "technical_feedback", "communication_feedback", "improved_answer", "recommended_topic"
  ]
};

export const GeminiFinalReportJsonSchema = {
  type: "object",
  properties: {
    overall_score: { type: "integer", description: "The calculated average score scaled to 0-100." },
    performance_level: { type: "string", description: "Candidate tier, e.g. 'Beginner', 'Intermediate', 'Advanced', or 'Professional'." },
    strong_areas: { type: "array", items: { type: "string" }, description: "List of topics/skills where the candidate scored well." },
    weak_areas: { type: "array", items: { type: "string" }, description: "List of topics/skills showing gaps." },
    technical_summary: { type: "string", description: "Review of overall technical capability and knowledge." },
    communication_summary: { type: "string", description: "Review of explanation style, clarity, and structured thinking." },
    topics_to_revise: { type: "array", items: { type: "string" }, description: "List of exactly 3 topics or concepts the student should revise next." },
    next_difficulty: { type: "string", enum: ["Easy", "Medium", "Hard"], description: "Recommended difficulty for their next interview." },
    final_message: { type: "string", description: "An encouraging, constructive final summary message." }
  },
  required: [
    "overall_score", "performance_level", "strong_areas", "weak_areas",
    "technical_summary", "communication_summary", "topics_to_revise", "next_difficulty", "final_message"
  ]
};

export const GeminiStudyPlanJsonSchema = {
  type: "object",
  properties: {
    plan_title: { type: "string", description: "Title of the study plan." },
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day: { type: "integer", description: "Day index from 1 to 7." },
          topic: { type: "string", description: "Specific sub-topic for the day." },
          objective: { type: "string", description: "Main learning objective for the day." },
          learning_activity: { type: "string", description: "Detailed description of what the user should read/learn." },
          practice_activity: { type: "string", description: "Practical challenge or mock interview exercise for the day." },
          duration_minutes: { type: "integer", description: "Recommended study time in minutes." }
        },
        required: ["day", "topic", "objective", "learning_activity", "practice_activity", "duration_minutes"]
      },
      description: "List of daily activities, must contain exactly 7 items."
    }
  },
  required: ["plan_title", "days"]
};
