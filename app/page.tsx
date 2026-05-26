"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { Sparkles, Flame, BookOpen, MessageSquare, ArrowRight, Shield, Globe2 } from "lucide-react";
import { LANGUAGE_MAP } from "@/components/Navbar";

export default function WelcomePage() {
  const router = useRouter();
  const { profile, login, signUp, startGuestSession, loading } = useAuth();
  
  const [tab, setTab] = useState<"login" | "signup" | "guest">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [dailyGoal, setDailyGoal] = useState(20);
  const [errorMsg, setErrorMsg] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Redirect to dashboard if logged in
  useEffect(() => {
    if (!loading && profile) {
      router.push("/dashboard");
    }
  }, [profile, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setAuthLoading(true);

    try {
      if (tab === "login") {
        await login(email, password);
        router.push("/dashboard");
      } else if (tab === "signup") {
        if (!displayName.trim()) {
          throw new Error("Please enter your name");
        }
        await signUp(email, password, displayName, targetLanguage, dailyGoal);
        router.push("/dashboard");
      } else if (tab === "guest") {
        const name = displayName.trim() || "Guest Learner";
        startGuestSession(name, targetLanguage, dailyGoal);
        router.push("/dashboard");
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message || "An authentication error occurred.";
      if (err.code === "auth/invalid-credential") {
        msg = "Invalid email or password.";
      } else if (err.code === "auth/email-already-in-use") {
        msg = "This email is already registered.";
      } else if (err.code === "auth/weak-password") {
        msg = "Password should be at least 6 characters.";
      }
      setErrorMsg(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading || (profile && !authLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent"></div>
          <p className="text-sm font-medium text-zinc-400">Heading to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-zinc-950 font-sans text-zinc-100 overflow-x-hidden selection:bg-violet-500/30 selection:text-violet-200">
      
      {/* Decorative Glow Elements */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />

      {/* Left Column: Interactive Showcase */}
      <div className="flex flex-col justify-between flex-1 p-8 lg:p-16 border-b lg:border-b-0 lg:border-r border-zinc-800/40 relative overflow-hidden z-10">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-teal-400 p-2 text-white shadow-lg shadow-violet-500/20">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white bg-clip-text bg-gradient-to-r from-zinc-50 to-zinc-300">
            Langlearn
          </span>
        </div>

        {/* Hero Copy */}
        <div className="my-auto py-12 max-w-xl">
          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Master languages. <br />
            Powered by{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-purple-400 to-teal-300">
              AI intelligence
            </span>
          </h1>
          <p className="mt-6 text-lg text-zinc-400 leading-relaxed">
            Step away from repetitive templates. Practice languages via natural, real-time simulated AI conversations, spaced-repetition cards, and gamified quizzes.
          </p>

          {/* Feature List */}
          <div className="mt-10 space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <BookOpen className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-200">Interactive Flashcards & Quizzes</h3>
                <p className="text-sm text-zinc-400">Spaced repetition and dynamic checks with XP gains and streaks.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
                <MessageSquare className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-200">AI Conversation Buddy</h3>
                <p className="text-sm text-zinc-400">Chat in real-life scenarios. Get helpful suggestions and audio translations.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400">
                <Flame className="h-4.5 w-4.5 fill-orange-500/10" />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-200">Gamified Daily Streaks</h3>
                <p className="text-sm text-zinc-400">Track stats, lock-in daily goals, and earn achievements as you progress.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-zinc-500 flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5" /> Secure authentication by Firebase. Fallback to LocalStorage.
        </div>
      </div>

      {/* Right Column: Authentication Panel */}
      <div className="flex items-center justify-center flex-1 p-6 lg:p-12 relative z-10 bg-zinc-950/20">
        <div className="w-full max-w-md rounded-3xl border border-zinc-800/60 bg-zinc-900/40 p-8 shadow-2xl backdrop-blur-xl">
          {/* Header tabs */}
          <div className="flex border-b border-zinc-800/60 pb-4 mb-6">
            <button
              onClick={() => { setTab("login"); setErrorMsg(""); }}
              className={`flex-1 text-center py-2 text-sm font-semibold transition-all relative ${
                tab === "login" ? "text-violet-400" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Sign In
              {tab === "login" && (
                <span className="absolute bottom-[-17px] left-0 right-0 h-0.5 bg-violet-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => { setTab("signup"); setErrorMsg(""); }}
              className={`flex-1 text-center py-2 text-sm font-semibold transition-all relative ${
                tab === "signup" ? "text-violet-400" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Register
              {tab === "signup" && (
                <span className="absolute bottom-[-17px] left-0 right-0 h-0.5 bg-violet-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => { setTab("guest"); setErrorMsg(""); }}
              className={`flex-1 text-center py-2 text-sm font-semibold transition-all relative ${
                tab === "guest" ? "text-teal-400" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Guest Entry
              {tab === "guest" && (
                <span className="absolute bottom-[-17px] left-0 right-0 h-0.5 bg-teal-400 rounded-full" />
              )}
            </button>
          </div>

          <h2 className="text-xl font-bold text-white mb-2">
            {tab === "login" && "Welcome back!"}
            {tab === "signup" && "Create your account"}
            {tab === "guest" && "Instant guest mode"}
          </h2>
          <p className="text-xs text-zinc-400 mb-6">
            {tab === "login" && "Enter your credentials to continue learning."}
            {tab === "signup" && "Start tracking your streaks and synchronizing to the cloud."}
            {tab === "guest" && "No account needed. Stats will be saved to your browser session."}
          </p>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-900/30 bg-red-950/20 p-3.5 text-xs font-medium text-red-400">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab !== "login" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {tab === "guest" ? "Nickname" : "Full Name"}
                </label>
                <input
                  type="text"
                  required={tab === "signup"}
                  placeholder={tab === "guest" ? "E.g. SpeedyLearner" : "John Doe"}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-violet-500/80 transition-all focus:ring-1 focus:ring-violet-500/20"
                />
              </div>
            )}

            {tab !== "guest" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-violet-500/80 transition-all focus:ring-1 focus:ring-violet-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-violet-500/80 transition-all focus:ring-1 focus:ring-violet-500/20"
                  />
                </div>
              </>
            )}

            {tab !== "login" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Language
                    </label>
                    <div className="relative">
                      <select
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white outline-none focus:border-violet-500 transition-all pr-8"
                      >
                        {Object.entries(LANGUAGE_MAP).map(([code, item]) => (
                          <option key={code} value={code} className="bg-zinc-900">
                            {item.flag} {item.name}
                          </option>
                        ))}
                      </select>
                      <Globe2 className="absolute right-3 top-3.5 h-4.5 w-4.5 text-zinc-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Daily Goal
                    </label>
                    <select
                      value={dailyGoal}
                      onChange={(e) => setDailyGoal(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white outline-none focus:border-violet-500 transition-all"
                    >
                      <option value={10} className="bg-zinc-900">Casual (10 XP)</option>
                      <option value={20} className="bg-zinc-900">Regular (20 XP)</option>
                      <option value={50} className="bg-zinc-900">Serious (50 XP)</option>
                      <option value={100} className="bg-zinc-900">Insane (100 XP)</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 px-4 text-sm font-semibold text-white shadow-lg transition-all ${
                tab === "guest"
                  ? "bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-600 hover:to-emerald-500 shadow-teal-500/20"
                  : "bg-gradient-to-r from-violet-600 to-purple-500 hover:from-violet-700 hover:to-purple-600 shadow-violet-500/20"
              } disabled:opacity-55 active:scale-[0.98] mt-6`}
            >
              {authLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  {tab === "login" && "Sign In"}
                  {tab === "signup" && "Register Account"}
                  {tab === "guest" && "Enter Sandbox"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
