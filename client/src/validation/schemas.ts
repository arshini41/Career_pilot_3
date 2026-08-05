import { z } from "zod";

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
  studentAnswer: z.string().min(1, "Answer cannot be empty").max(4000, "Answer too long"),
});
