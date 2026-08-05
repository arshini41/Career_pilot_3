import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { InterviewSetupSchema } from "../validation/schemas";
import { z } from "zod";
import { 
  Play, 
  Sliders, 
  BookOpen, 
  Loader2 
} from "lucide-react";

type SetupFormValues = z.infer<typeof InterviewSetupSchema>;

export const InterviewSetupPage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
  } = useForm<SetupFormValues>({
    resolver: zodResolver(InterviewSetupSchema) as any,
    defaultValues: {
      targetRole: profile?.target_role || "Frontend Developer",
      interviewType: "Technical",
      topic: "",
      difficulty: profile?.preferred_difficulty || "Easy",
      totalQuestions: 5,
    },
  });

  const selectedRole = watch("targetRole");
  const selectedType = watch("interviewType");
  const selectedDifficulty = watch("difficulty");
  const selectedCount = watch("totalQuestions");

  // Dynamic topics based on target role (from page 8)
  const roleTopics: Record<string, string[]> = {
    "Frontend Developer": [
      "HTML", "CSS", "JavaScript", "TypeScript", "React",
      "API integration", "Browser concepts", "Web performance", "Accessibility"
    ],
    "Backend Developer": [
      "Node.js", "Express.js", "REST APIs", "Authentication",
      "Authorization", "SQL", "PostgreSQL", "Database design", "Security", "Error handling"
    ],
    "Full-Stack Developer": [
      "React", "Node.js", "Express.js", "APIs", "Supabase",
      "Authentication", "Authorization", "Database relationships", "Deployment", "Git"
    ]
  };

  const topics = roleTopics[selectedRole] || [];

  // Reset topic selection if the role changes
  useEffect(() => {
    setValue("topic", topics[0] || "");
  }, [selectedRole]);

  const onSubmit = async (values: SetupFormValues) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const response = await api.post("/api/interviews/start", values);
      // Redirect to the active interview session page
      navigate(`/interview/${response.session.id}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to initialize mock interview. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="border-b border-dark-800 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Configure Mock Interview
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Set up the constraints for the adaptive AI coach. Your answers will determine the flow.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-900/30 bg-red-950/15 p-4 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Step 1: Role and Topic */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            1. Role & Topic Focus
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">Target Developer Role</label>
              <select
                className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                {...register("targetRole")}
                disabled={submitting}
              >
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full-Stack Developer">Full-Stack Developer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">Interview Focus Topic</label>
              <select
                className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                {...register("topic")}
                disabled={submitting}
              >
                {topics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Settings */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <Sliders className="h-5 w-5 text-indigo-400" />
            2. Interview Parameters
          </h3>

          {/* Interview Type Selector cards */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Interview Format</label>
            <div className="grid gap-4 sm:grid-cols-3">
              {["Technical", "HR", "Mixed"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setValue("interviewType", type as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                    selectedType === type
                      ? "border-indigo-500 bg-indigo-500/10 text-white font-semibold"
                      : "border-dark-700 bg-dark-950 text-gray-400 hover:text-white"
                  }`}
                  disabled={submitting}
                >
                  <span>{type} Focus</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selector cards */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Difficulty Level</label>
            <div className="grid gap-4 sm:grid-cols-3">
              {["Easy", "Medium", "Hard"].map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setValue("difficulty", diff as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                    selectedDifficulty === diff
                      ? "border-emerald-500 bg-emerald-500/10 text-white font-semibold"
                      : "border-dark-700 bg-dark-950 text-gray-400 hover:text-white"
                  }`}
                  disabled={submitting}
                >
                  <span>{diff}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Question Count Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Number of Questions</label>
            <div className="grid gap-4 sm:grid-cols-3">
              {[3, 5, 10].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setValue("totalQuestions", count as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                    selectedCount === count
                      ? "border-indigo-500 bg-indigo-500/10 text-white font-semibold"
                      : "border-dark-700 bg-dark-950 text-gray-400 hover:text-white"
                  }`}
                  disabled={submitting}
                >
                  <span className="text-lg font-bold">{count}</span>
                  <span className="text-xs text-gray-500 mt-0.5">Questions</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 transition-all duration-200"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Initializing AI Session...
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              Start Mock Interview
            </>
          )}
        </button>
      </form>
    </div>
  );
};
