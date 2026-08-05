import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { ProfileSchema } from "../validation/schemas";
import { z } from "zod";
import { 
  Briefcase, 
  GraduationCap, 
  Settings, 
  Plus, 
  X, 
  ArrowRight, 
  Sliders, 
  Loader2 
} from "lucide-react";

type ProfileFormValues = z.infer<typeof ProfileSchema>;

export const OnboardingPage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States for custom tag inputs
  const [knownTechInput, setKnownTechInput] = useState("");
  const [knownTechs, setKnownTechs] = useState<string[]>([]);
  const [weakTechInput, setWeakTechInput] = useState("");
  const [weakTechs, setWeakTechs] = useState<string[]>([]);

  // Default values pulled from Supabase User Auth metadata
  const defaultFullName = user?.user_metadata?.full_name || "";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema) as any,
    defaultValues: {
      fullName: defaultFullName,
      targetRole: "Frontend Developer",
      experienceLevel: "Entry Level",
      preferredDifficulty: "Easy",
      dailyPreparationMinutes: 60,
    },
  });

  const selectedRole = watch("targetRole");
  const selectedDifficulty = watch("preferredDifficulty");

  // Tag helper: add a known technology
  const addKnownTech = () => {
    const trimmed = knownTechInput.trim();
    if (trimmed && !knownTechs.includes(trimmed)) {
      const updated = [...knownTechs, trimmed];
      setKnownTechs(updated);
      setValue("knownTechnologies", updated);
      setKnownTechInput("");
    }
  };

  const removeKnownTech = (tech: string) => {
    const updated = knownTechs.filter(t => t !== tech);
    setKnownTechs(updated);
    setValue("knownTechnologies", updated);
  };

  // Tag helper: add a weak technology
  const addWeakTech = () => {
    const trimmed = weakTechInput.trim();
    if (trimmed && !weakTechs.includes(trimmed)) {
      const updated = [...weakTechs, trimmed];
      setWeakTechs(updated);
      setValue("weakTechnologies", updated);
      setWeakTechInput("");
    }
  };

  const removeWeakTech = (tech: string) => {
    const updated = weakTechs.filter(t => t !== tech);
    setWeakTechs(updated);
    setValue("weakTechnologies", updated);
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await api.put("/api/profile", values);
      await refreshProfile();
      navigate("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const roles: Array<ProfileFormValues["targetRole"]> = [
    "Frontend Developer",
    "Backend Developer",
    "Full-Stack Developer",
  ];

  const difficulties: Array<ProfileFormValues["preferredDifficulty"]> = [
    "Easy",
    "Medium",
    "Hard",
  ];

  return (
    <div className="min-h-screen bg-dark-955 flex items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl space-y-8 rounded-2xl border border-dark-700 bg-dark-900 p-8 sm:p-10 shadow-xl relative">
        {/* Soft background decorative glow */}
        <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-indigo-500/5 blur-2xl" />

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Welcome to <span className="bg-gradient-to-r from-emerald-400 to-indigo-500 bg-clip-text text-transparent">CareerPilot AI</span>
          </h1>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            Let's configure your interview goals so the coach can generate highly targeted mock questions and schedules.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-900/30 bg-red-950/10 p-4 text-sm text-red-400">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-dark-800 pb-2 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-400" />
              Academic & Personal
            </h3>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="fullName">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  type="text"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Alex Smith"
                  {...register("fullName")}
                  disabled={submitting}
                />
                {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="university">
                  University / College
                </label>
                <input
                  id="university"
                  type="text"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="State University"
                  {...register("university")}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="currentYear">
                  Current Year of Study / Status
                </label>
                <input
                  id="currentYear"
                  type="text"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="3rd Year Undergraduate / Bootcamper"
                  {...register("currentYear")}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="experienceLevel">
                  Experience Tier *
                </label>
                <select
                  id="experienceLevel"
                  className="block w-full rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  {...register("experienceLevel")}
                  disabled={submitting}
                >
                  <option value="Entry Level">Entry Level / Student</option>
                  <option value="Junior Developer">Junior (0-2 years)</option>
                  <option value="Mid Level">Mid Level (2-5 years)</option>
                  <option value="Senior Developer">Senior (5+ years)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Career Targets */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-dark-800 pb-2 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-indigo-400" />
              Interview Settings & Target Role
            </h3>

            {/* Target Role Selector cards */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">Target Developer Role *</label>
              <div className="grid gap-4 sm:grid-cols-3">
                {roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setValue("targetRole", role)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                      selectedRole === role
                        ? "border-indigo-500 bg-indigo-500/10 text-white font-semibold"
                        : "border-dark-700 bg-dark-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>{role}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Difficulty */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">Default Coach Difficulty *</label>
              <div className="grid gap-4 sm:grid-cols-3">
                {difficulties.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setValue("preferredDifficulty", diff)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                      selectedDifficulty === diff
                        ? "border-emerald-500 bg-emerald-500/10 text-white font-semibold"
                        : "border-dark-700 bg-dark-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>{diff}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Technical Focus */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-dark-800 pb-2 flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-400" />
              Technologies & Languages
            </h3>

            {/* Known Technologies tag input */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">
                Technologies You Are Confident In
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={knownTechInput}
                  onChange={(e) => setKnownTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addKnownTech())}
                  className="block flex-1 rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g. React, Python, Docker (press Enter to add)"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={addKnownTech}
                  className="rounded-xl bg-dark-800 border border-dark-700 hover:bg-dark-700 p-3 text-indigo-400"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {knownTechs.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 px-2.5 py-1 text-xs font-semibold text-indigo-300"
                  >
                    {tech}
                    <button type="button" onClick={() => removeKnownTech(tech)} className="text-indigo-400 hover:text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Weak Technologies tag input */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-1.5">
                Topics/Skills to Revise (Weak Areas)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={weakTechInput}
                  onChange={(e) => setWeakTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addWeakTech())}
                  className="block flex-1 rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g. SQL JOINs, Redux, Big O notation (press Enter to add)"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={addWeakTech}
                  className="rounded-xl bg-dark-800 border border-dark-700 hover:bg-dark-700 p-3 text-emerald-400"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {weakTechs.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300"
                  >
                    {tech}
                    <button type="button" onClick={() => removeWeakTech(tech)} className="text-emerald-400 hover:text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Daily Target slider */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-dark-800 pb-2 flex items-center gap-2">
              <Sliders className="h-5 w-5 text-indigo-400" />
              Study Commitment
            </h3>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-gray-300">Daily Preparation Goal</label>
                <span className="text-indigo-400 font-bold text-sm bg-indigo-500/10 px-3 py-1 rounded-lg">
                  {watch("dailyPreparationMinutes")} minutes / day
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="240"
                step="15"
                className="w-full h-2 bg-dark-950 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                {...register("dailyPreparationMinutes", { valueAsNumber: true })}
                disabled={submitting}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>15 mins</span>
                <span>1 hr</span>
                <span>2 hrs</span>
                <span>4 hrs</span>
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
                Saving Profile Settings...
              </>
            ) : (
              <>
                Complete Setup & Launch Dashboard
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
