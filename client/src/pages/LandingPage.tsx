import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ShieldCheck, Zap, BarChart3, GraduationCap, ArrowRight } from "lucide-react";

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100 flex flex-col justify-between">
      {/* Header Navigation */}
      <nav className="flex h-20 items-center justify-between px-6 md:px-12 border-b border-dark-800 bg-dark-900/50 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2 font-bold text-2xl tracking-wide">
          <span className="bg-gradient-to-r from-emerald-400 to-indigo-500 bg-clip-text text-transparent">
            CareerPilot AI
          </span>
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all duration-200"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all duration-200"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center px-6 py-20 text-center max-w-5xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/5 px-4 py-1.5 text-xs font-semibold text-indigo-400">
          <GraduationCap className="h-4 w-4" />
          <span>Real-Time AI-Powered Technical Interview Coach</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Supercharge Your Technical{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-500 bg-clip-text text-transparent">
            Interview Readiness
          </span>
        </h1>
        
        <p className="text-lg text-gray-400 max-w-3xl leading-relaxed">
          CareerPilot AI conducts realistic mock interviews tailored to your experience level. Receive real-time Gemini-evaluated feedback, identify critical knowledge gaps, and get personalized 7-day preparation plans.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md pt-4">
          {user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 w-full sm:w-auto justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 transition-all duration-200"
            >
              Access Study Board
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="flex items-center gap-2 w-full sm:w-auto justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 hover:-translate-y-0.5 transition-all duration-200"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto justify-center rounded-xl border border-dark-700 bg-dark-800 hover:bg-dark-700 px-8 py-4 text-base font-semibold text-gray-300 hover:text-white transition-all duration-200"
              >
                Log In
              </Link>
            </>
          )}
        </div>

        {/* Feature Highlights */}
        <div className="grid gap-8 sm:grid-cols-3 w-full pt-16 border-t border-dark-800">
          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-2xl bg-indigo-500/5 border border-indigo-500/20 p-4 text-indigo-400 mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-lg">Real-Time Adaptivity</h3>
            <p className="mt-2 text-sm text-gray-400 leading-relaxed">
              Gemini adjusts questions dynamically based on your previous answers and experience tier.
            </p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-2xl bg-emerald-500/5 border border-emerald-500/20 p-4 text-emerald-400 mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-lg">Detailed Evaluations</h3>
            <p className="mt-2 text-sm text-gray-400 leading-relaxed">
              Get detailed scoring breakdowns for correctness, communication quality, and complete model answers.
            </p>
          </div>

          <div className="flex flex-col items-center text-center p-4">
            <div className="rounded-2xl bg-teal-500/5 border border-teal-500/20 p-4 text-teal-400 mb-4">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-lg">Progress Analytics</h3>
            <p className="mt-2 text-sm text-gray-400 leading-relaxed">
              Track your average scores, revision requirements, and progress trends across core software engineering topics.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-gray-500 border-t border-dark-800 bg-dark-950">
        <p>© {new Date().getFullYear()} CareerPilot AI. Built for real-time developer mock interview coaching.</p>
      </footer>
    </div>
  );
};
