import React from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon: LucideIcon;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon,
  actionText,
  onAction,
}) => {
  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-dark-700 bg-dark-900/50 p-8 text-center">
      <div className="mb-4 rounded-full bg-dark-800 p-4 border border-dark-700 text-gray-400">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
      <p className="mt-2 text-sm text-gray-400 max-w-sm">{description}</p>
      
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:-translate-y-0.5 transition-all duration-200"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
