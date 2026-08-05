import React from "react";

interface LoadingStateProps {
  message?: string;
  subMessage?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = "Loading content...",
  subMessage,
}) => {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dark-700 bg-dark-900 p-8 text-center">
      <div className="relative mb-6 h-12 w-12 pulsing-loader">
        <div className="h-6 w-6 rounded-full bg-indigo-500" />
      </div>
      <h3 className="text-lg font-semibold text-white">{message}</h3>
      {subMessage && <p className="mt-2 text-sm text-gray-400 max-w-sm">{subMessage}</p>}
    </div>
  );
};
