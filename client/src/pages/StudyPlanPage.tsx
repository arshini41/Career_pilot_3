import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { LoadingState } from "../components/LoadingState";
import { ErrorAlert } from "../components/ErrorAlert";
import { EmptyState } from "../components/EmptyState";
import { 
  Calendar, 
  Clock, 
  BookOpen, 
  HelpCircle, 
  PlusCircle, 
  Award,
  ChevronRight,
  Loader2 
} from "lucide-react";

export const StudyPlanPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract id from search query ?id=XYZ
  const queryParams = new URLSearchParams(location.search);
  const queryId = queryParams.get("id");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [activePlan, setActivePlan] = useState<any | null>(null);
  const [allPlans, setAllPlans] = useState<any[]>([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [generatingNew, setGeneratingNew] = useState(false);

  const loadStudyPlans = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (queryId) {
        // Load specific plan
        const plan = await api.get(`/api/study-plans/${queryId}`);
        setActivePlan(plan);
      } else {
        // Load all plans and take the newest one
        const plans = await api.get("/api/study-plans");
        setAllPlans(plans || []);
        if (plans && plans.length > 0) {
          setActivePlan(plans[0]);
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to load study plan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudyPlans();
  }, [queryId]);

  const handleCreateGeneralPlan = async () => {
    setGeneratingNew(true);
    setErrorMsg(null);
    try {
      const response = await api.post("/api/study-plans", {});
      navigate(`/study-plan?id=${response.id}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate AI study plan.");
    } finally {
      setGeneratingNew(false);
    }
  };

  if (loading) {
    return <LoadingState message="Configuring daily curriculum..." subMessage="Formatting learning activities and custom practice exercises..." />;
  }

  if (errorMsg && !activePlan) {
    return <ErrorAlert message={errorMsg} onRetry={loadStudyPlans} />;
  }

  if (!activePlan) {
    return (
      <EmptyState
        title="No Study Plan Active"
        description="You can generate a customized 7-day daily prep schedule tailored to your weak areas."
        icon={Calendar}
        actionText={generatingNew ? "Generating curriculum..." : "Create AI Study Plan"}
        onAction={handleCreateGeneralPlan}
      />
    );
  }

  const days = activePlan.plan_content?.days || [];
  const selectedDay = days[selectedDayIndex];

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="border-b border-dark-800 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            AI Preparation Roadmap
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Topic: <span className="text-white font-semibold">{activePlan.plan_title}</span>
          </p>
        </div>

        <div className="flex gap-3">
          {allPlans.length > 1 && (
            <select
              className="rounded-xl border border-dark-700 bg-dark-900 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={activePlan.id}
              onChange={(e) => navigate(`/study-plan?id=${e.target.value}`)}
            >
              {allPlans.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  Plan {idx + 1} ({new Date(p.created_at).toLocaleDateString()})
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleCreateGeneralPlan}
            disabled={generatingNew}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
          >
            {generatingNew ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Drafting Schedule...
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                New Study Plan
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

      {/* 2. Interactive 7-Day Slider / Tab indicators */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Calendar Days list */}
        <div className="lg:col-span-1 rounded-2xl border border-dark-700 bg-dark-900 p-6 space-y-4">
          <h3 className="text-base font-bold text-white uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            7-Day Schedule
          </h3>
          
          <div className="flex flex-col gap-2">
            {days.map((d: any, idx: number) => {
              const isActive = selectedDayIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                    isActive
                      ? "border-indigo-500 bg-indigo-500/10 text-white font-semibold"
                      : "border-dark-700 bg-dark-950 text-gray-400 hover:bg-dark-800 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isActive ? "bg-indigo-600 text-white" : "bg-dark-800 text-gray-400"
                    }`}>
                      D{d.day}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{d.topic}</div>
                      <span className="text-[10px] text-gray-500 uppercase flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {d.duration_minutes} mins
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`h-4 w-4 text-gray-500 transition-transform ${isActive ? "translate-x-1" : ""}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Day Curriculum Card */}
        {selectedDay ? (
          <div className="lg:col-span-2 rounded-2xl border border-dark-700 bg-dark-900 p-8 space-y-8 relative overflow-hidden">
            {/* Background glow decoration */}
            <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />

            {/* Day Title */}
            <div className="flex justify-between items-start border-b border-dark-850 pb-4">
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Active Curriculum</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">
                  Day {selectedDay.day}: {selectedDay.topic}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 text-xs font-bold text-indigo-400">
                <Clock className="h-3.5 w-3.5" />
                {selectedDay.duration_minutes} mins target
              </span>
            </div>

            {/* Curriculum Blocks */}
            <div className="space-y-6">
              {/* Objective */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Award className="h-4 w-4 text-indigo-400" />
                  Day's Learning Objective
                </h4>
                <p className="text-sm text-gray-200 leading-relaxed font-semibold pl-6">
                  {selectedDay.objective}
                </p>
              </div>

              {/* Learning Activity */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-emerald-400" />
                  Theoretical Study Task
                </h4>
                <div className="rounded-xl bg-dark-950 p-4 border border-dark-850 text-sm text-gray-300 leading-relaxed pl-6 border-l-4 border-l-emerald-500">
                  {selectedDay.learning_activity}
                </div>
              </div>

              {/* Practical Exercise */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-indigo-400" />
                  Hands-On Practice Challenge
                </h4>
                <div className="rounded-xl bg-dark-950 p-4 border border-dark-850 text-sm text-gray-300 leading-relaxed pl-6 border-l-4 border-l-indigo-500">
                  {selectedDay.practice_activity}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2">
            <LoadingState message="Loading day curriculum..." />
          </div>
        )}
      </div>
    </div>
  );
};
