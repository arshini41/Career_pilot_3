import React from "react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: "positive" | "negative" | "neutral";
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  description,
  icon,
  trend,
  trendType = "neutral",
}) => {
  const getTrendColor = () => {
    if (trendType === "positive") return "text-emerald-400";
    if (trendType === "negative") return "text-red-400";
    return "text-gray-400";
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-dark-700 bg-dark-900 p-6 transition-all duration-300 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5 group">
      {/* Background soft glow decoration */}
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-indigo-500/5 blur-xl group-hover:bg-indigo-500/10 transition-all duration-300" />
      
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
        </div>
        <div className="rounded-xl bg-dark-800 p-3 text-indigo-400 border border-dark-700">
          {icon}
        </div>
      </div>
      
      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-gray-400">{description}</p>
        {trend && (
          <span className={`text-xs font-semibold ${getTrendColor()}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};
