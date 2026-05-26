"use client";

import React, { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar, LANGUAGE_MAP } from "@/components/Navbar";
import { useAuth } from "@/context/auth";
import { getMockLeaderboard, LeaderboardUser } from "@/lib/firebase/db";
import { 
  Flame, 
  Award, 
  BookOpen, 
  MessageSquare, 
  Trophy, 
  Compass, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  UserCheck
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { profile, updateProfileData } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    if (profile) {
      setLeaderboard(getMockLeaderboard(profile));
      
      // Automatic streak maintenance logic:
      // If user hasn't active today, set active today
      const today = new Date().toISOString().split("T")[0];
      if (profile.lastActive !== today) {
        let newStreak = profile.streak;
        
        if (profile.lastActive) {
          const lastActiveDate = new Date(profile.lastActive);
          const todayDate = new Date(today);
          const diffTime = Math.abs(todayDate.getTime() - lastActiveDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            newStreak += 1;
          } else if (diffDays > 1) {
            newStreak = 1; // streak broken, reset to 1
          }
        } else {
          newStreak = 1; // first log
        }
        
        updateProfileData({
          lastActive: today,
          streak: newStreak
        });
      }
    }
  }, [profile]);

  if (!profile) return null;

  const currentLang = LANGUAGE_MAP[profile.targetLanguage] || { flag: "🌐", name: "English" };
  const dailyGoalPercent = Math.min(Math.round((profile.xp / profile.dailyGoal) * 100), 100);

  // Generate last 7 days for the calendar widget
  const getWeekDays = () => {
    const days = ["S", "M", "T", "W", "T", "F", "S"];
    const todayIndex = new Date().getDay();
    return days.map((day, idx) => {
      const isToday = idx === todayIndex;
      // Assume they completed active days based on some math/streak
      const isActive = idx <= todayIndex && profile.streak > 0;
      return { day, isToday, isActive };
    });
  };

  const weekDays = getWeekDays();

  // Achievement definitions
  const achievements = [
    { id: "first_steps", title: "First Steps", desc: "Earned your first XP points", icon: Compass, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
    { id: "vocab_master", title: "Vocabulary Master", desc: "Learned 10+ words in target language", icon: BookOpen, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
    { id: "streak_3", title: "Consistent Learner", desc: "Achieved a 3-day streak", icon: Flame, color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
    { id: "super_learner", title: "Super Learner", desc: "Accumulated over 100 XP", icon: Trophy, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" }
  ];

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-20 md:pb-0">
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-1 md:pl-64 min-h-screen relative overflow-x-hidden">
          
          {/* Top backdrop glow */}
          <div className="absolute top-0 right-0 h-[400px] w-[500px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none z-0" />
          <div className="absolute top-40 left-10 h-[300px] w-[300px] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none z-0" />

          <div className="relative max-w-6xl mx-auto p-6 md:p-10 z-10 pt-20 md:pt-10 space-y-8">
            
            {/* Header Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900/60 pb-6">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl text-white">
                  Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-teal-300">{profile.displayName}</span>!
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                  Keep up the momentum. Today you are learning <span className="text-zinc-100 font-semibold">{currentLang.flag} {currentLang.name}</span>.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link href="/vocabulary" className="flex items-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors bg-violet-500/10 border border-violet-500/25 px-4 py-2.5 rounded-xl shadow-lg shadow-violet-500/5">
                  <Sparkles className="h-4 w-4" />
                  <span>Start Learning</span>
                </Link>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Streak Card */}
              <div className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
                <div className="absolute top-4 right-4 text-orange-500/15">
                  <Flame className="h-16 w-16 fill-orange-500/15" />
                </div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Current Streak</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-white">{profile.streak}</span>
                  <span className="text-sm font-semibold text-orange-400">days active</span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  {profile.streak > 0 
                    ? "Fantastic job! Log in tomorrow to keep the streak going."
                    : "Complete a lesson today to start your streak!"}
                </p>
              </div>

              {/* XP Progress Card */}
              <div className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
                <div className="absolute top-4 right-4 text-teal-400/15">
                  <Award className="h-16 w-16" />
                </div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">XP Goal Progress</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-white">{profile.xp}</span>
                  <span className="text-sm font-semibold text-teal-400">/ {profile.dailyGoal} XP</span>
                </div>
                {/* Progress bar */}
                <div className="mt-3.5">
                  <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400 transition-all duration-500" 
                      style={{ width: `${dailyGoalPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[11px] text-zinc-400">Daily Target</span>
                    <span className="text-[11px] font-bold text-teal-400">{dailyGoalPercent}%</span>
                  </div>
                </div>
              </div>

              {/* Words Learned Card */}
              <div className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
                <div className="absolute top-4 right-4 text-purple-400/15">
                  <BookOpen className="h-16 w-16" />
                </div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Vocabulary Mastery</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-white">{profile.wordsLearned?.length || 0}</span>
                  <span className="text-sm font-semibold text-purple-400">words unlocked</span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  Learn vocab words via flashcards or AI chatting to expand your bank.
                </p>
              </div>
            </div>

            {/* Middle Section: Weekly Tracker & Modules */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Columns: Activity & Modules */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Weekly Calendar Widget */}
                <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-300">
                      <TrendingUp className="h-4.5 w-4.5 text-violet-400" />
                      Weekly Attendance
                    </h3>
                    <span className="text-xs text-zinc-400">Streak: {profile.streak} days</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 py-2">
                    {weekDays.map((item, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                        <span className="text-xs text-zinc-500 font-semibold">{item.day}</span>
                        <div 
                          className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all ${
                            item.isActive 
                              ? "bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-md shadow-orange-500/10"
                              : item.isToday 
                                ? "border-2 border-dashed border-zinc-700 bg-zinc-900/40 text-zinc-400"
                                : "bg-zinc-900/60 text-zinc-600 border border-zinc-800/50"
                          }`}
                        >
                          {item.isActive ? (
                            <Flame className="h-5 w-5 fill-white" />
                          ) : (
                            <span className="text-xs font-semibold">{idx + 1}</span>
                          )}
                        </div>
                        {item.isToday && <span className="text-[9px] font-bold text-violet-400 uppercase tracking-widest mt-0.5">Today</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Modules Grid */}
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider text-zinc-300">Choose a Learning Deck</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Vocab/Flashcard module */}
                    <Link href="/vocabulary" className="group rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-5 hover:bg-zinc-900/60 hover:border-violet-500/30 transition-all duration-200 shadow-md">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 group-hover:scale-105 transition-transform mb-4">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <h4 className="font-bold text-white group-hover:text-violet-400 transition-colors flex items-center gap-1.5">
                        Vocabulary Deck
                        <ArrowRight className="h-4 w-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        Study categories using interactive cards with flip effects and speech engines.
                      </p>
                    </Link>

                    {/* AI Chat Buddy module */}
                    <Link href="/chat" className="group rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-5 hover:bg-zinc-900/60 hover:border-teal-500/30 transition-all duration-200 shadow-md">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 group-hover:scale-105 transition-transform mb-4">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <h4 className="font-bold text-white group-hover:text-teal-400 transition-colors flex items-center gap-1.5">
                        AI Dialogue Partner
                        <ArrowRight className="h-4 w-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        Engage in text chats tailored around daily scenarios. Get instant tips.
                      </p>
                    </Link>
                  </div>
                </div>

              </div>

              {/* Right Column: Leaderboard & Achievements */}
              <div className="space-y-6">
                
                {/* Leaderboard Card */}
                <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-5 backdrop-blur-md">
                  <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-300 mb-4 border-b border-zinc-800/50 pb-3">
                    <Trophy className="h-4.5 w-4.5 text-yellow-400" />
                    Weekly Standings
                  </h3>
                  <div className="space-y-3.5">
                    {leaderboard.map((user, idx) => (
                      <div 
                        key={idx} 
                        className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                          user.isCurrentUser 
                            ? "bg-violet-500/10 border-violet-500/30 shadow-inner" 
                            : "border-transparent bg-zinc-900/30"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-xs font-black w-5 text-center ${
                            idx === 0 ? "text-yellow-400" : idx === 1 ? "text-zinc-300" : idx === 2 ? "text-amber-600" : "text-zinc-500"
                          }`}>
                            {idx + 1}
                          </span>
                          <span className="text-lg">{user.avatar}</span>
                          <span className={`text-xs font-semibold truncate max-w-[110px] ${user.isCurrentUser ? "text-violet-300" : "text-zinc-300"}`}>
                            {user.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <span className="text-zinc-100">{user.xp}</span>
                          <span className="text-[10px] text-zinc-500 font-medium">XP</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Achievements Section */}
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-300 mb-6">
                <UserCheck className="h-4.5 w-4.5 text-violet-400" />
                Achievements
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {achievements.map((ach) => {
                  const Icon = ach.icon;
                  const isUnlocked = profile.achievements?.includes(ach.id);
                  return (
                    <div 
                      key={ach.id} 
                      className={`flex items-start gap-3.5 p-4 rounded-xl border transition-all ${
                        isUnlocked 
                          ? `${ach.color} shadow-lg shadow-zinc-950/20` 
                          : "border-zinc-800/30 bg-zinc-900/10 opacity-40 select-none"
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-zinc-950/60 shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          {ach.title}
                          {isUnlocked && <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0 fill-emerald-500/10" />}
                        </h4>
                        <p className="text-[10px] text-zinc-400 leading-normal mt-1">{ach.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
