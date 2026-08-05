import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { api } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { LoadingState } from "../components/LoadingState";
import { ErrorAlert } from "../components/ErrorAlert";
import { ProcessingStatusBadge } from "../components/ProcessingStatusBadge";
import { FeedbackPanel } from "../components/FeedbackPanel";
import { 
  ArrowRight, 
  ChevronRight, 
  Send, 
  AlertTriangle,
  Award,
  LogOut,
  HelpCircle,
  Loader2
} from "lucide-react";

export const LiveInterviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States
  const [session, setSession] = useState<any | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);
  
  const [studentAnswer, setStudentAnswer] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [completingSession, setCompletingSession] = useState(false);
  const [generatingNext, setGeneratingNext] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const activeQuestionIndex = (session?.current_question_number || 1) - 1;
  const activeQuestion = questions[activeQuestionIndex];
  const activeAnswer = activeQuestion ? answers.find(a => a.question_id === activeQuestion.id) : null;

  // 1. Fetch initial session details
  const fetchSessionDetails = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.get(`/api/interviews/${id}`);
      setSession(data.session);
      setQuestions(data.questions || []);
      setAnswers(data.answers || []);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to load active mock interview details.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionDetails();
  }, [id]);

  // 2. Realtime Subscription
  useEffect(() => {
    if (!id || !user) return;

    const channel = supabase
      .channel(`session-${id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "interview_sessions",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          const updatedSession = payload.new;
          setSession(updatedSession);
          
          // If status completed or failed, or transitioned back to waiting, reload lists to grab new questions or answers
          if (
            updatedSession.processing_status === "question_ready" || 
            updatedSession.processing_status === "waiting" || 
            updatedSession.processing_status === "completed" ||
            updatedSession.processing_status === "failed"
          ) {
            fetchSessionDetails(false);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [id, user]);

  // 3. Prevent Unload Warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (session && session.status === "in_progress") {
        e.preventDefault();
        e.returnValue = "You have an active mock interview in progress. Leaving this page will suspend your session. Exit?";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [session]);

  // 4. Submit active answer
  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentAnswer.trim() || !activeQuestion) return;

    setSubmittingAnswer(true);
    setErrorMsg(null);
    try {
      await api.post(`/api/interviews/${id}/answer`, {
        questionId: activeQuestion.id,
        studentAnswer: studentAnswer.trim(),
      });
      setStudentAnswer("");
      // Realtime subscription will receive session update and fetch the updated details
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to submit answer. Please try again.");
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // 5. Trigger next question generation
  const handleNextQuestion = async () => {
    setGeneratingNext(true);
    setErrorMsg(null);
    try {
      await api.post(`/api/interviews/${id}/question`);
      // Realtime subscription will handle reload
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate next question.");
    } finally {
      setGeneratingNext(false);
    }
  };

  // 6. Complete interview
  const handleCompleteInterview = async () => {
    setCompletingSession(true);
    setErrorMsg(null);
    try {
      await api.post(`/api/interviews/${id}/complete`);
      navigate(`/interview/${id}/result`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to finalize report. Please retry.");
      setCompletingSession(false);
    }
  };

  if (loading) {
    return <LoadingState message="Connecting to interview session..." subMessage="Initializing coach environment and loading active question logs..." />;
  }

  if (errorMsg && !session) {
    return <ErrorAlert message={errorMsg} onRetry={() => fetchSessionDetails()} />;
  }

  // Redirect if interview is already completed
  if (session && session.status === "completed") {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-dark-900 border border-dark-700 rounded-2xl max-w-lg mx-auto mt-12 space-y-6">
        <div className="rounded-full bg-emerald-500/10 p-4 border border-emerald-500/20 text-emerald-400">
          <Award className="h-10 w-10" />
        </div>
        <h3 className="text-xl font-bold text-white">Interview already completed!</h3>
        <p className="text-sm text-gray-400">
          The feedback report for this interview session is generated and saved in your student profile history.
        </p>
        <Link
          to={`/interview/${id}/result`}
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition-all duration-200"
        >
          View Evaluation Report
        </Link>
      </div>
    );
  }

  const progressPercentage = Math.round(((session?.current_question_number || 1) / (session?.total_questions || 5)) * 100);
  const isPendingAI = 
    session?.processing_status === "generating_question" || 
    session?.processing_status === "evaluating_answer" ||
    session?.processing_status === "generating_feedback" ||
    session?.processing_status === "saving_result";

  return (
    <div className="space-y-8">
      {/* 1. Sticky Interview Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-dark-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Mock Technical Session
            </h1>
            <span className="px-2.5 py-1 text-xs font-bold bg-dark-800 border border-dark-700 text-gray-300 rounded-lg">
              {session?.topic}
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Format: {session?.interview_type} Focus • Level: {session?.difficulty}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ProcessingStatusBadge status={session?.processing_status} />
          
          <button
            onClick={() => setShowExitConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            Suspend
          </button>
        </div>
      </div>

      {/* Exit confirmation modal overlay */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-dark-900 border border-dark-700 rounded-2xl p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-red-500/10 p-3 border border-red-500/20 text-red-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Suspend interview session?</h3>
                <p className="text-sm text-gray-400">
                  You can resume this mock session at any time from your student dashboard. Are you sure you want to suspend it?
                </p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl"
              >
                Suspend Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Progress Indicators */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
          <span>Question {session?.current_question_number} of {session?.total_questions}</span>
          <span>{progressPercentage}% Completed</span>
        </div>
        <div className="w-full bg-dark-800 rounded-full h-2">
          <div 
            className="bg-indigo-500 h-2 rounded-full transition-all duration-500" 
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-900/30 bg-red-950/15 p-4 text-sm text-red-400">
          {errorMsg}
        </div>
      )}

      {/* 3. Main Workspace Grid */}
      {activeQuestion ? (
        <div className="space-y-6">
          
          {/* Question Display Card */}
          <div className="rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
              <HelpCircle className="h-4 w-4" />
              <span>Skill tested: {activeQuestion.skill_tested || "Concept Knowledge"}</span>
            </div>
            
            <h2 className="text-xl font-bold text-white leading-relaxed">
              {activeQuestion.question}
            </h2>
          </div>

          {/* Answer Submission Form / Feedback section */}
          {activeAnswer ? (
            /* Question is answered -> render evaluation feedback */
            <div className="rounded-2xl border border-dark-700 bg-dark-900/40 p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-dark-800 pb-4">
                <h3 className="text-lg font-bold text-white">Your Answer Evaluation</h3>
                <div className="text-right">
                  <span className="text-xs text-gray-400 mr-2">Score awarded:</span>
                  <span className="text-xl font-extrabold text-indigo-400">{activeAnswer.score} / 10</span>
                </div>
              </div>

              {/* Render the core feedback metrics */}
              <FeedbackPanel
                correctPoints={activeAnswer.correct_points || []}
                missingPoints={activeAnswer.missing_points || []}
                incorrectPoints={activeAnswer.incorrect_points || []}
                technicalFeedback={activeAnswer.technical_feedback}
                communicationFeedback={activeAnswer.communication_feedback}
                improvedAnswer={activeAnswer.improved_answer}
                recommendedTopic={activeAnswer.recommended_topic}
                followUpQuestion={activeAnswer.follow_up_question}
              />

              {/* Next navigation actions */}
              <div className="flex justify-end pt-4 border-t border-dark-800">
                {session.current_question_number < session.total_questions ? (
                  <button
                    onClick={handleNextQuestion}
                    disabled={generatingNext || isPendingAI}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
                  >
                    {generatingNext ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating Question...
                      </>
                    ) : (
                      <>
                        Generate Question {session.current_question_number + 1}
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleCompleteInterview}
                    disabled={completingSession || isPendingAI}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 px-8 py-3.5 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
                  >
                    {completingSession ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Finalizing Performance Report...
                      </>
                    ) : (
                      <>
                        Complete Interview & View Report
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Question is unanswered -> render input textarea */
            <form onSubmit={handleSubmitAnswer} className="space-y-4">
              <div>
                <label htmlFor="student-answer" className="block text-sm font-semibold text-gray-300 mb-2">
                  Input your response below. Explain your thought process clearly, referencing core terms.
                </label>
                
                <textarea
                  id="student-answer"
                  rows={8}
                  disabled={submittingAnswer || isPendingAI}
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  maxLength={4000}
                  className="block w-full rounded-xl border border-dark-700 bg-dark-900 p-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-sans leading-relaxed"
                  placeholder="Type your detailed response here... (recommended 2-5 sentences or paragraphs, matching code terms where relevant)"
                />

                <div className="flex justify-between items-center mt-2 text-xs text-gray-500 font-medium">
                  <span>Aim to hit all critical details of the concept.</span>
                  <span>{studentAnswer.length} / 4000 characters</span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!studentAnswer.trim() || submittingAnswer || isPendingAI}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 transition-all duration-200"
                >
                  {submittingAnswer ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting for Coach Evaluation...
                    </>
                  ) : (
                    <>
                      Submit Answer
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <LoadingState message="Connecting to AI Session..." subMessage="Checking queue logs and generating active question card..." />
      )}
    </div>
  );
};
