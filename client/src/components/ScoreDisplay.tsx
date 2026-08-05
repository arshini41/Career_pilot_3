import React from "react";

interface ScoreDisplayProps {
  score: number;
  max?: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  score,
  max = 10,
  label = "Score",
  size = "md",
}) => {
  const percentage = Math.min(Math.max((score / max) * 100, 0), 100);
  
  // Calculate SVG attributes
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine colors based on thresholds
  const getColorClasses = () => {
    const ratio = score / max;
    if (ratio >= 0.8) return { stroke: "stroke-emerald-500", text: "text-emerald-400", bg: "bg-emerald-500/5", border: "border-emerald-500/20" };
    if (ratio >= 0.5) return { stroke: "stroke-amber-500", text: "text-amber-400", bg: "bg-amber-500/5", border: "border-amber-500/20" };
    return { stroke: "stroke-red-500", text: "text-red-400", bg: "bg-red-500/5", border: "border-red-500/20" };
  };

  const colors = getColorClasses();

  const sizeClasses = {
    sm: { container: "h-24 w-24", textVal: "text-lg", textLbl: "text-[10px]" },
    md: { container: "h-36 w-36", textVal: "text-2xl", textLbl: "text-xs" },
    lg: { container: "h-48 w-48", textVal: "text-4xl", textLbl: "text-sm" },
  };

  const selectedSize = sizeClasses[size];

  return (
    <div className={`flex flex-col items-center justify-center rounded-2xl border p-4 ${colors.bg} ${colors.border}`}>
      <div className={`relative ${selectedSize.container}`}>
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            className="stroke-dark-700"
            fill="none"
            strokeWidth={strokeWidth}
            r={radius}
            cx="60"
            cy="60"
          />
          {/* Progress circle */}
          <circle
            className={`transition-all duration-1000 ease-out ${colors.stroke}`}
            fill="none"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            r={radius}
            cx="60"
            cy="60"
          />
        </svg>
        {/* Centered values */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`font-extrabold ${selectedSize.textVal} ${colors.text}`}>
            {score}
          </span>
          <span className="text-gray-400 font-semibold text-[10px] uppercase tracking-wider mt-0.5">
            / {max}
          </span>
        </div>
      </div>
      <span className="mt-3 font-semibold text-sm text-gray-300 tracking-wide uppercase">{label}</span>
    </div>
  );
};
