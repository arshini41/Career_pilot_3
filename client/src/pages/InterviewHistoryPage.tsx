import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { LoadingState } from "../components/LoadingState";
import { ErrorAlert } from "../components/ErrorAlert";
import { EmptyState } from "../components/EmptyState";
import { HelpCircle, ArrowRight, Calendar } from "lucide-react";

export const InterviewHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.get("/api/interviews");
      setSessions(data || []);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to load interview history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  if (loading) {
    return <LoadingState message="Retrieving your interview history..." subMessage="Loading session details and scores..." />;
  }

  if (errorMsg) {
    return <ErrorAlert message={errorMsg} onRetry={loadHistory} />;
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-dark-800 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Interview History
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Review your past mock interviews, scores, and performance levels.
          </p>
        </div>
        <Link
          to="/interview/new"
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all duration-200"
        >
          Start New Interview
        </Link>
      </div>

      {sessions.length > 0 ? (
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dark-800 text-xs font-semibold text-gray-400 uppercase">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Topic</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800 text-sm">
                {sessions.map((session) => {
                  const date = new Date(session.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  });
                  return (
                    <tr key={session.id} className="hover:bg-dark-800/40 transition-colors">
                      <td className="py-4 px-4 text-gray-400 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{date}</span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-white">{session.topic}</td>
                      <td className="py-4 px-4 text-gray-400">{session.interview_type}</td>
                      <td className="py-4 px-4">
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
                      <td className="py-4 px-4 font-bold text-indigo-400">
                        {session.status === "completed" ? `${session.overall_score}%` : "—"}
                      </td>
                      <td className="py-4 px-4 capitalize">
                        <span
                          className={`inline-block w-2 h-2 rounded-full mr-2 ${
                            session.status === "completed"
                              ? "bg-emerald-500"
                              : session.status === "in_progress"
                              ? "bg-amber-500"
                              : "bg-red-500"
                          }`}
                        />
                        <span className="text-gray-300 text-xs">{session.status.replace("_", " ")}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No Interviews Found"
          description="You haven't taken any mock interviews yet. Ready to try one?"
          icon={HelpCircle}
          actionText="Start Mock Interview"
          onAction={() => navigate("/interview/new")}
        />
      )}
    </div>
  );
};
