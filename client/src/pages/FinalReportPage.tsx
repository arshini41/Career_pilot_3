import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";
import { ScoreDisplay } from "../components/ScoreDisplay";
import { LoadingState } from "../components/LoadingState";
import { ErrorAlert } from "../components/ErrorAlert";
import { 
  Trophy, 
  BookOpen, 
  AlertTriangle,
  ArrowRight,
  Loader2 
} from "lucide-react";

export const FinalReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [session, setSession] = useState<any | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  
  const [generatingPlan, setGeneratingPlan] = useState(false);

  const loadReport = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.get(`/api/interviews/${id}`);
      setSession(data.session);
      setQuestions(data.questions || []);
      setAnswers(data.answers || []);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to load performance report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [id]);

  const handleGenerateStudyPlan = async () => {
    setGeneratingPlan(true);
    setErrorMsg(null);
    try {
      const response = await api.post("/api/study-plans", { sessionId: id });
      // Redirect to the newly generated study plan view
      navigate(`/study-plan?id=${response.id}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate AI study plan. Please try again.");
      setGeneratingPlan(false);
    }
  };

  if (loading) {
    return <LoadingState message="Compiling performance results..." subMessage="Calculating overall metrics, communication scores, and revision points..." />;
  }

  if (errorMsg && !session) {
    return <ErrorAlert message={errorMsg} onRetry={loadReport} />;
  }

  const overallScoreVal = Number(session?.overall_score || 0);

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="border-b border-dark-800 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Session Evaluation Report
            </h1>
            <span className="px-2.5 py-1 text-xs font-bold bg-dark-800 border border-dark-700 text-gray-300 rounded-lg capitalize">
              {session?.topic}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Role: {session?.target_role} • Format: {session?.interview_type} Focus
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/dashboard"
            className="rounded-xl border border-dark-700 bg-dark-800 hover:bg-dark-700 px-5 py-3 text-sm font-semibold text-gray-300"
          >
            Dashboard
          </Link>
          <button
            onClick={handleGenerateStudyPlan}
            disabled={generatingPlan}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
          >
            {generatingPlan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Plan...
              </>
            ) : (
              <>
                Generate 7-Day Study Plan
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-900/30 bg-red-950/15 p-4 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      {/* 2. Top Metric Panel */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Score Dial */}
        <div className="md:col-span-1 flex justify-center items-center">
          <ScoreDisplay score={overallScoreVal} max={100} label="Overall Score" size="lg" />
        </div>

        {/* Level and message summary */}
        <div className="md:col-span-2 rounded-2xl border border-dark-700 bg-dark-900 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Evaluation Tier</span>
              <span className="px-2.5 py-1 text-xs font-extrabold rounded bg-indigo-500/10 text-indigo-300 uppercase tracking-wide">
                {session?.performance_level || "Intermediate"}
              </span>
            </div>
            
            <p className="text-gray-300 text-sm leading-relaxed italic">
              "{session?.final_message}"
            </p>
          </div>

          <div className="border-t border-dark-800 pt-4 mt-6 flex justify-between text-xs text-gray-400">
            <span>Difficulty Target: <strong className="text-white">{session?.difficulty}</strong></span>
            <span>Next Recommended: <strong className="text-indigo-400 uppercase">{session?.next_difficulty}</strong></span>
          </div>
        </div>
      </div>

      {/* 3. Strengths and Weaknesses */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Strong Areas */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-emerald-500" />
            Key Strengths Identified
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            {session?.strong_areas && session.strong_areas.map((area: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-500 mt-1">•</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weak Areas */}
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Areas For Improvement
          </h3>
          <ul className="space-y-2 text-sm text-gray-300">
            {session?.weak_areas && session.weak_areas.map((area: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-500 mt-1">•</span>
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Summaries */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-3">
          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Technical Review</h4>
          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{session?.technical_summary}</p>
        </div>

        <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-3">
          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Communication & Structuring Review</h4>
          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{session?.communication_summary}</p>
        </div>
      </div>

      {/* 5. Revision Roadmap */}
      <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-400" />
          Topics Recommended For Revision
        </h3>
        <p className="text-xs text-gray-400">
          The coach recommends focusing on these exactly 3 sub-concepts during study sessions:
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {session?.topics_to_revise && session.topics_to_revise.map((topic: string, idx: number) => (
            <div key={idx} className="rounded-xl bg-dark-950 p-4 border border-dark-800 text-center font-bold text-white text-sm">
              {topic}
            </div>
          ))}
        </div>
      </div>

      {/* 6. Question Log Table */}
      <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
        <h3 className="text-lg font-bold text-white">Question History & Answer Logs</h3>
        
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const ans = answers.find(a => a.question_id === q.id);
            return (
              <div key={q.id} className="rounded-xl border border-dark-850 bg-dark-950 p-5 space-y-3">
                <div className="flex justify-between items-start gap-4">
                  <span className="text-xs font-bold text-indigo-400 uppercase">Question {idx + 1}</span>
                  {ans && (
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Score: {ans.score} / 10
                    </span>
                  )}
                </div>
                <h4 className="font-semibold text-white text-sm">{q.question}</h4>
                {ans && (
                  <div className="text-xs text-gray-400 border-l border-dark-700 pl-3 italic">
                    <span className="font-semibold text-gray-300">Your response:</span> "{ans.student_answer}"
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
