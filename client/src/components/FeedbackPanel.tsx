import React from "react";
import { CheckCircle2, AlertTriangle, XCircle, ArrowRight, BookOpen } from "lucide-react";

interface FeedbackPanelProps {
  correctPoints?: string[];
  missingPoints?: string[];
  incorrectPoints?: string[];
  technicalFeedback: string;
  communicationFeedback: string;
  improvedAnswer: string;
  recommendedTopic?: string;
  followUpQuestion?: string;
}

export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({
  correctPoints = [],
  missingPoints = [],
  incorrectPoints = [],
  technicalFeedback,
  communicationFeedback,
  improvedAnswer,
  recommendedTopic,
  followUpQuestion,
}) => {
  return (
    <div className="space-y-6">
      {/* 1. Bullet Points Lists */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Correct Points */}
        <div className="rounded-xl border border-emerald-900/30 bg-emerald-950/10 p-5">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-3">
            <CheckCircle2 className="h-5 w-5" />
            <span>Correct Points ({correctPoints.length})</span>
          </div>
          {correctPoints.length > 0 ? (
            <ul className="space-y-2 text-sm text-gray-300">
              {correctPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic">No positive key concepts identified.</p>
          )}
        </div>

        {/* Missing Points */}
        <div className="rounded-xl border border-amber-900/30 bg-amber-950/10 p-5">
          <div className="flex items-center gap-2 text-amber-400 font-semibold mb-3">
            <AlertTriangle className="h-5 w-5" />
            <span>Missing Points ({missingPoints.length})</span>
          </div>
          {missingPoints.length > 0 ? (
            <ul className="space-y-2 text-sm text-gray-300">
              {missingPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 mt-1">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic">All expected key concepts were covered!</p>
          )}
        </div>

        {/* Incorrect Points */}
        <div className="rounded-xl border border-red-900/30 bg-red-950/10 p-5">
          <div className="flex items-center gap-2 text-red-400 font-semibold mb-3">
            <XCircle className="h-5 w-5" />
            <span>Incorrect/Misleading ({incorrectPoints.length})</span>
          </div>
          {incorrectPoints.length > 0 ? (
            <ul className="space-y-2 text-sm text-gray-300">
              {incorrectPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-red-500 mt-1">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic">No incorrect details detected.</p>
          )}
        </div>
      </div>

      {/* 2. Structured Feedback */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-dark-700 bg-dark-900 p-5 space-y-2">
          <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">Technical Feedback</h4>
          <p className="text-sm text-gray-300 leading-relaxed">{technicalFeedback}</p>
        </div>
        
        <div className="rounded-xl border border-dark-700 bg-dark-900 p-5 space-y-2">
          <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">Communication Feedback</h4>
          <p className="text-sm text-gray-300 leading-relaxed">{communicationFeedback}</p>
        </div>
      </div>

      {/* 3. Recommended revision topic */}
      {recommendedTopic && (
        <div className="flex items-center gap-3 rounded-xl border border-dark-700 bg-dark-900 px-5 py-4">
          <BookOpen className="h-5 w-5 text-indigo-400" />
          <div className="text-sm">
            <span className="text-gray-400 font-medium">Recommended revision: </span>
            <span className="text-white font-bold bg-dark-800 border border-dark-600 px-2.5 py-1 rounded-lg ml-1">
              {recommendedTopic}
            </span>
          </div>
        </div>
      )}

      {/* 4. Model Answer */}
      <div className="rounded-xl border border-dark-700 bg-dark-900/50 p-6 space-y-3">
        <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Model Interview-Ready Answer</h4>
        <div className="rounded-lg bg-dark-950 p-4 border border-dark-800 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
          {improvedAnswer}
        </div>
      </div>

      {/* 5. Follow-up question if available */}
      {followUpQuestion && (
        <div className="rounded-xl border border-indigo-900/30 bg-indigo-950/10 p-5 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm uppercase tracking-wide">
            <ArrowRight className="h-4 w-4" />
            <span>Follow-Up Practice Prompt</span>
          </div>
          <p className="text-sm text-gray-200 font-medium italic">"{followUpQuestion}"</p>
        </div>
      )}
    </div>
  );
};
