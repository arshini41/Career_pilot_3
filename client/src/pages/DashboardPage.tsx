import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { DashboardCard } from "../components/DashboardCard";
import { LoadingState } from "../components/LoadingState";
import { ErrorAlert } from "../components/ErrorAlert";
import { EmptyState } from "../components/EmptyState";
import { 
  Trophy, 
  Target, 
  Clock, 
  ArrowRight, 
  HelpCircle, 
  Calendar,
  Sparkles,
  BookOpen,
  History
} from "lucide-react";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.get("/api/dashboard");
      setStats(data);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingState message="Fetching student records..." subMessage="Calculating average metrics and historical scores..." />;
  }

  if (errorMsg) {
    return <ErrorAlert message={errorMsg} onRetry={loadDashboard} />;
  }

  // Redirect to onboarding if profile is not completed
  if (stats && !stats.onboarding_completed) {
    return (
      <EmptyState
        title="Profile Setup Required"
        description="Please complete your student profile setup to access your study board and mock interviews."
        icon={BookOpen}
        actionText="Complete Profile Onboarding"
        onAction={() => navigate("/onboarding")}
      />
    );
  }

  const { profile, stats: performance, recentSessions, progress } = stats;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-dark-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Welcome back, {profile.fullName}!
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Preparing for <span className="text-white font-semibold">{profile.targetRole}</span> • Target study of {profile.dailyPreparationMinutes} mins/day
          </p>
        </div>
        <Link
          to="/interview/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:-translate-y-0.5 transition-all duration-200"
        >
          Start Mock Interview
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Average Score"
          value={performance.completedSessions > 0 ? `${performance.averageScore} / 10` : "—"}
          description="Across completed interviews"
          icon={<Trophy className="h-6 w-6" />}
        />
        <DashboardCard
          title="Best Performance"
          value={performance.completedSessions > 0 ? `${performance.bestScore} / 10` : "—"}
          description="Highest scored mock session"
          icon={<Sparkles className="h-6 w-6" />}
          trendType="positive"
        />
        <DashboardCard
          title="Total Mock Sessions"
          value={performance.totalSessions}
          description="Attempted interview sessions"
          icon={<Target className="h-6 w-6" />}
        />
        <DashboardCard
          title="Daily Study Plan"
          value={`${profile.dailyPreparationMinutes}m`}
          description="Target minutes set in settings"
          icon={<Clock className="h-6 w-6" />}
        />
      </div>

      {/* Primary Panels Layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Weak Areas & Progress Stats */}
        <div className="lg:col-span-1 space-y-6">
          {/* Weak Areas Card */}
          <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-500" />
              Focus Areas (Weaknesses)
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              These topics are factored into the question generator and daily schedules.
            </p>
            {profile.weakTechnologies && profile.weakTechnologies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.weakTechnologies.map((tech: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-400"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">No weaknesses declared. Start an interview to auto-detect gaps.</p>
            )}
          </div>

          {/* Core Strengths Card */}
          <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="h-5 w-5 text-emerald-500" />
              Primary Strengths
            </h3>
            {profile.knownTechnologies && profile.knownTechnologies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.knownTechnologies.map((tech: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-400"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">No confident skills specified.</p>
            )}
          </div>
        </div>

        {/* Right Column: Recent Sessions & Progress list */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Sessions list */}
          <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <History className="h-5 w-5 text-indigo-400" />
                Recent Mock Interviews
              </h3>
              <Link to="/history" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                View All
              </Link>
            </div>

            {recentSessions && recentSessions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-semibold text-gray-400 uppercase">
                      <th className="py-3 px-4">Topic</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-800 text-sm">
                    {recentSessions.map((session: any) => (
                      <tr key={session.id} className="hover:bg-dark-800/40 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">{session.topic}</td>
                        <td className="py-3 px-4 text-gray-400">{session.interview_type}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                              session.difficulty === "Easy"
                                ? "bg-emerald-950/40 text-emerald-400"
                                : session.difficulty === "Medium"
                                ? "bg-amber-950/40 text-amber-400"
                                : "bg-red-950/40 text-red-400"
                            }`}
                          >
                            {session.difficulty}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-indigo-400">
                          {session.status === "completed" ? `${session.overall_score}%` : "—"}
                        </td>
                        <td className="py-3 px-4 capitalize">
                          <span
                            className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${
                              session.status === "completed"
                                ? "bg-emerald-500"
                                : session.status === "in_progress"
                                ? "bg-amber-500 animate-pulse"
                                : "bg-red-500"
                            }`}
                          />
                          <span className="text-gray-300 text-xs">{session.status.replace("_", " ")}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {session.status === "in_progress" ? (
                            <Link
                              to={`/interview/${session.id}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300"
                            >
                              Resume
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ) : (
                            <Link
                              to={`/interview/${session.id}/result`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300"
                            >
                              View Report
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No Interviews Yet"
                description="Take your first adaptive mock interview to test your coding skills."
                icon={HelpCircle}
                actionText="Start Mock Interview"
                onAction={() => navigate("/interview/new")}
              />
            )}
          </div>

          {/* Topic Progress Metrics */}
          {progress && progress.length > 0 && (
            <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-500" />
                Performance By Topic
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {progress.map((item: any) => (
                  <div key={item.id} className="rounded-xl bg-dark-950 p-4 border border-dark-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-sm">{item.topic}</span>
                      <span className="text-xs text-gray-500">{item.attempts} attempt(s)</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Average Score</span>
                        <span className="text-indigo-400 font-bold">{item.average_score} / 10</span>
                      </div>
                      <div className="w-full bg-dark-800 rounded-full h-1.5">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full"
                          style={{ width: `${(Number(item.average_score) / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Best Score</span>
                      <span className="text-emerald-400 font-semibold">{item.best_score} / 10</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
