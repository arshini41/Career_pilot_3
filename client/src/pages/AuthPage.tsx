import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { KeyRound, Mail, User, AlertCircle, Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

interface AuthPageProps {
  mode: "login" | "register";
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = (location.state as any)?.from?.pathname || "/dashboard";

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate(redirectPath, { replace: true });
    }
  }, [user, navigate, redirectPath]);

  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const {
    register: registerSignUp,
    handleSubmit: handleSignUpSubmit,
    formState: { errors: signUpErrors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (error) throw error;
      
      await refreshProfile();
      navigate(redirectPath, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to sign in. Please verify your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const onRegister = async (data: RegisterFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
          },
        },
      });
      if (error) throw error;

      // Note: Supabase auto-login can be active. If so, refresh user state.
      // If email confirmation is required, inform the user, but for demo/workshops it usually logs them in directly.
      await refreshProfile();
      navigate("/onboarding", { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to register account.");
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-dark-700 bg-dark-900 p-8 shadow-xl shadow-black/40 relative">
        {/* Soft back glow */}
        <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-tr from-indigo-500/5 to-emerald-500/5 blur-xl" />

        <div className="text-center">
          <Link to="/" className="inline-block font-extrabold text-3xl tracking-wide">
            <span className="bg-gradient-to-r from-emerald-400 to-indigo-500 bg-clip-text text-transparent">
              CareerPilot AI
            </span>
          </Link>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
            {isLogin ? "Sign in to your account" : "Create your student account"}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            {isLogin ? "Or " : "Already registered? "}
            <Link
              to={isLogin ? "/register" : "/login"}
              className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              {isLogin ? "create an account for free" : "sign in here"}
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-3 rounded-xl border border-red-900/30 bg-red-950/15 p-4 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {isLogin ? (
          /* Login Form */
          <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="login-email">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <Mail className="h-5 w-5" />
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className={`block w-full rounded-xl border bg-dark-950 pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                      loginErrors.email ? "border-red-500" : "border-dark-700"
                    }`}
                    placeholder="you@university.edu"
                    {...registerLogin("email")}
                    disabled={submitting}
                  />
                </div>
                {loginErrors.email && (
                  <p className="mt-1.5 text-xs text-red-500">{loginErrors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <KeyRound className="h-5 w-5" />
                  </span>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    className={`block w-full rounded-xl border bg-dark-950 pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                      loginErrors.password ? "border-red-500" : "border-dark-700"
                    }`}
                    placeholder="••••••••"
                    {...registerLogin("password")}
                    disabled={submitting}
                  />
                </div>
                {loginErrors.password && (
                  <p className="mt-1.5 text-xs text-red-500">{loginErrors.password.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 transition-all duration-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        ) : (
          /* Register Form */
          <form onSubmit={handleSignUpSubmit(onRegister)} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="register-name">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <User className="h-5 w-5" />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    className={`block w-full rounded-xl border bg-dark-950 pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                      signUpErrors.fullName ? "border-red-500" : "border-dark-700"
                    }`}
                    placeholder="Alex Smith"
                    {...registerSignUp("fullName")}
                    disabled={submitting}
                  />
                </div>
                {signUpErrors.fullName && (
                  <p className="mt-1.5 text-xs text-red-500">{signUpErrors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="register-email">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <Mail className="h-5 w-5" />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    className={`block w-full rounded-xl border bg-dark-950 pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                      signUpErrors.email ? "border-red-500" : "border-dark-700"
                    }`}
                    placeholder="you@university.edu"
                    {...registerSignUp("email")}
                    disabled={submitting}
                  />
                </div>
                {signUpErrors.email && (
                  <p className="mt-1.5 text-xs text-red-500">{signUpErrors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1.5" htmlFor="register-password">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <KeyRound className="h-5 w-5" />
                  </span>
                  <input
                    id="register-password"
                    type="password"
                    autoComplete="new-password"
                    className={`block w-full rounded-xl border bg-dark-950 pl-11 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                      signUpErrors.password ? "border-red-500" : "border-dark-700"
                    }`}
                    placeholder="Min. 6 characters"
                    {...registerSignUp("password")}
                    disabled={submitting}
                  />
                </div>
                {signUpErrors.password && (
                  <p className="mt-1.5 text-xs text-red-500">{signUpErrors.password.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 transition-all duration-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
