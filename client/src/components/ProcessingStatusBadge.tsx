import React from "react";
import { Loader2, CheckCircle2, AlertCircle, PlayCircle, HelpCircle } from "lucide-react";

interface ProcessingStatusBadgeProps {
  status: 
    | "waiting"
    | "generating_question"
    | "question_ready"
    | "evaluating_answer"
    | "generating_feedback"
    | "saving_result"
    | "completed"
    | "failed"
    | string;
}

export const ProcessingStatusBadge: React.FC<ProcessingStatusBadgeProps> = ({ status }) => {
  const getBadgeConfig = () => {
    switch (status) {
      case "waiting":
        return {
          text: "Waiting for Answer",
          classes: "bg-indigo-950/40 text-indigo-400 border-indigo-900/30",
          icon: <PlayCircle className="h-4 w-4" />,
          isProcessing: false,
        };
      case "generating_question":
        return {
          text: "Coach is Generating Question...",
          classes: "bg-amber-950/40 text-amber-400 border-amber-900/30",
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          isProcessing: true,
        };
      case "question_ready":
        return {
          text: "Question Ready",
          classes: "bg-emerald-950/40 text-emerald-400 border-emerald-900/30",
          icon: <HelpCircle className="h-4 w-4" />,
          isProcessing: false,
        };
      case "evaluating_answer":
        return {
          text: "Coach is Evaluating Answer...",
          classes: "bg-amber-950/40 text-amber-400 border-amber-900/30",
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          isProcessing: true,
        };
      case "generating_feedback":
        return {
          text: "Analyzing Performance Report...",
          classes: "bg-amber-950/40 text-amber-400 border-amber-900/30",
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          isProcessing: true,
        };
      case "saving_result":
        return {
          text: "Saving Results...",
          classes: "bg-indigo-950/40 text-indigo-400 border-indigo-900/30",
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          isProcessing: true,
        };
      case "completed":
        return {
          text: "Interview Completed",
          classes: "bg-emerald-950/40 text-emerald-400 border-emerald-900/30",
          icon: <CheckCircle2 className="h-4 w-4" />,
          isProcessing: false,
        };
      case "failed":
        return {
          text: "Failed",
          classes: "bg-red-950/40 text-red-400 border-red-900/30",
          icon: <AlertCircle className="h-4 w-4" />,
          isProcessing: false,
        };
      default:
        return {
          text: status || "Unknown",
          classes: "bg-gray-950/40 text-gray-400 border-gray-900/30",
          icon: null,
          isProcessing: false,
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.classes}`}>
      {config.icon}
      <span>{config.text}</span>
    </span>
  );
};
