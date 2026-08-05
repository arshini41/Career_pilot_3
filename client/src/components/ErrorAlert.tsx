import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  title = "An Error Occurred",
  message,
  onRetry,
}) => {
  return (
    <div className="rounded-2xl border border-red-900/30 bg-red-950/15 p-6 text-left">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-red-950/50 p-3 text-red-400 border border-red-900/30">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-sm text-gray-300">{message}</p>
          
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-4 flex items-center gap-2 rounded-xl bg-red-900/30 hover:bg-red-900/50 px-4 py-2 text-xs font-semibold text-red-200 border border-red-800/30 transition-all duration-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
