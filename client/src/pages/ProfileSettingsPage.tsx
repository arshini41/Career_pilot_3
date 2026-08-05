import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { ProfileSchema } from "../validation/schemas";
import { z } from "zod";
import { 
  Save, 
  Plus, 
  X, 
  Loader2, 
  CheckCircle2, 
  User, 
  BookOpen, 
  Sliders 
} from "lucide-react";

type ProfileFormValues = z.infer<typeof ProfileSchema>;

export const ProfileSettingsPage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States for custom tags
  const [knownTechInput, setKnownTechInput] = useState("");
  const [knownTechs, setKnownTechs] = useState<string[]>([]);
  const [weakTechInput, setWeakTechInput] = useState("");
  const [weakTechs, setWeakTechs] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema) as any,
  });

  const selectedRole = watch("targetRole");
  const selectedDifficulty = watch("preferredDifficulty");

  // Load profile values into the form on mount
  useEffect(() => {
    if (profile && profile.onboarding_completed) {
      reset({
        fullName: profile.full_name,
        university: profile.university || "",
        currentYear: profile.current_year || "",
        targetRole: profile.target_role,
        experienceLevel: profile.experience_level,
        preferredDifficulty: profile.preferred_difficulty,
        knownTechnologies: profile.known_technologies || [],
        weakTechnologies: profile.weak_technologies || [],
        dailyPreparationMinutes: profile.daily_preparation_minutes || 60,
      });
      setKnownTechs(profile.known_technologies || []);
      setWeakTechs(profile.weak_technologies || []);
    }
  }, [profile, reset]);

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
    setSuccess(false);
    setErrorMsg(null);
    try {
      await api.put("/api/profile", values);
      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile configurations.");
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
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="border-b border-dark-800 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Profile Settings
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Update your account, university details, and default interview coach configurations.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-900/30 bg-emerald-950/15 p-4 text-sm text-emerald-400">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <p>Profile configurations saved successfully!</p>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-900/30 bg-red-950/15 p-4 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Section 1: Academic Profile */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <User className="h-5 w-5 text-indigo-400" />
            Academic Background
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

        {/* Section 2: Coach Customization */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <Sliders className="h-5 w-5 text-indigo-400" />
            Interview Coach Customization
          </h3>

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

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-3">Default Difficulty *</label>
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
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            Technical Gaps & Skills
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
                placeholder="e.g. React, Python (press Enter to add)"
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
              Focus Areas (Weaknesses)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={weakTechInput}
                onChange={(e) => setWeakTechInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addWeakTech())}
                className="block flex-1 rounded-xl border border-dark-700 bg-dark-950 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g. SQL JOINs, Redux (press Enter to add)"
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

        {/* Study Target */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-dark-800 pb-3">
            <Sliders className="h-5 w-5 text-indigo-400" />
            Study Goals
          </h3>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-300">Daily Preparation Commitment</label>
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
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 transition-all duration-200"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Profile Configurations...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Configurations
            </>
          )}
        </button>
      </form>
    </div>
  );
};
