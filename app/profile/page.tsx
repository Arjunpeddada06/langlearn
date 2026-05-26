"use client";

import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar, LANGUAGE_MAP } from "@/components/Navbar";
import { useAuth } from "@/context/auth";
import { 
  User, 
  Globe2, 
  Trophy, 
  Save, 
  Trash2, 
  CheckCircle2, 
  Award,
  Sparkles,
  Compass,
  Flame,
  BookOpen
} from "lucide-react";

export default function ProfilePage() {
  const { profile, updateProfileData, logout } = useAuth();
  
  const [displayName, setDisplayName] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [dailyGoal, setDailyGoal] = useState(20);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setTargetLanguage(profile.targetLanguage);
      setDailyGoal(profile.dailyGoal);
    }
  }, [profile]);

  if (!profile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveLoading(true);

    try {
      await updateProfileData({
        displayName: displayName.trim() || profile.displayName,
        targetLanguage,
        dailyGoal
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleResetData = async () => {
    if (confirm("Are you sure you want to reset all your progress (XP, streaks, words learned, achievements)? This cannot be undone.")) {
      try {
        await updateProfileData({
          xp: 0,
          streak: 0,
          wordsLearned: [],
          achievements: [],
          lastActive: null
        });
        alert("Progress reset successfully!");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const achievements = [
    { id: "first_steps", title: "First Steps", desc: "Earned your first XP points", icon: Compass, color: "text-blue-400 bg-blue-500/10 border-blue-500/25" },
    { id: "vocab_master", title: "Vocabulary Master", desc: "Learned 10+ words in target language", icon: BookOpen, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" },
    { id: "streak_3", title: "Consistent Learner", desc: "Achieved a 3-day streak", icon: Flame, color: "text-orange-400 bg-orange-500/10 border-orange-500/25" },
    { id: "super_learner", title: "Super Learner", desc: "Accumulated over 100 XP", icon: Trophy, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/25" }
  ];

  const unlockedCount = achievements.filter(a => profile.achievements?.includes(a.id)).length;

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-20 md:pb-0">
        <Navbar />

        <main className="flex-1 md:pl-64 min-h-screen relative">
          {/* Gradients */}
          <div className="absolute top-0 right-0 h-[300px] w-[300px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-10 left-10 h-[300px] w-[300px] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none z-0" />

          <div className="relative max-w-4xl mx-auto p-6 md:p-10 z-10 pt-20 md:pt-10 space-y-8">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                <User className="h-8 w-8 text-violet-400" />
                Profile Settings
              </h1>
              <p className="text-sm text-zinc-400 mt-2">
                Update your account info, target language choice, daily commitment targets, and review unlocked badges.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Form card - Left 2 Columns */}
              <div className="lg:col-span-2 rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
                <h3 className="font-bold text-white text-base mb-6 pb-2 border-b border-zinc-800/50">Personal Details</h3>
                
                {saveSuccess && (
                  <div className="mb-4 rounded-xl border border-emerald-900/30 bg-emerald-950/20 p-3.5 text-xs font-semibold text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Profile settings updated successfully!</span>
                  </div>
                )}

                <form onSubmit={handleSave} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Display Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-violet-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Learning Language</label>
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
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Daily XP Target</label>
                      <select
                        value={dailyGoal}
                        onChange={(e) => setDailyGoal(Number(e.target.value))}
                        className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950/60 py-3 px-4 text-sm text-white outline-none focus:border-violet-500 transition-all"
                      >
                        <option value={10} className="bg-zinc-900 font-semibold text-zinc-300">Casual (10 XP)</option>
                        <option value={20} className="bg-zinc-900 font-semibold text-zinc-300">Regular (20 XP)</option>
                        <option value={50} className="bg-zinc-900 font-semibold text-zinc-300">Serious (50 XP)</option>
                        <option value={100} className="bg-zinc-900 font-semibold text-zinc-300">Insane (100 XP)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-zinc-800/40 mt-6">
                    <button
                      type="button"
                      onClick={handleResetData}
                      className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      Reset Learning Data
                    </button>

                    <button
                      type="submit"
                      disabled={saveLoading}
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 hover:from-violet-700 hover:to-purple-600 py-3 px-6 text-xs font-bold text-white shadow-lg shadow-violet-500/10 transition-all disabled:opacity-50"
                    >
                      {saveLoading ? (
                        <div className="h-4.5 w-4.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Statistics & badges glance - Right Column */}
              <div className="space-y-6">
                
                {/* Stats recap card */}
                <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-5 backdrop-blur-md space-y-4">
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider text-zinc-300 pb-2 border-b border-zinc-800/40">Metrics</h3>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-zinc-900/50 border border-zinc-850 p-3.5 rounded-xl text-center">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Level</span>
                      <span className="text-xl font-extrabold text-white mt-1 block flex items-center justify-center gap-1">
                        <Sparkles className="h-4 w-4 text-violet-400 fill-violet-500/10 shrink-0" />
                        {Math.floor(profile.xp / 100) + 1}
                      </span>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-850 p-3.5 rounded-xl text-center">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Badges</span>
                      <span className="text-xl font-extrabold text-teal-400 mt-1 block flex items-center justify-center gap-1">
                        <Trophy className="h-4 w-4 text-teal-400 shrink-0" />
                        {unlockedCount} / 4
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-400 border-t border-zinc-800/30 pt-3 flex flex-col gap-2">
                    <div className="flex justify-between">
                      <span>Total XP:</span>
                      <span className="font-semibold text-zinc-200">{profile.xp} XP</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Streak:</span>
                      <span className="font-semibold text-zinc-200">{profile.streak} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Words learned:</span>
                      <span className="font-semibold text-zinc-200">{profile.wordsLearned?.length || 0}</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Achievements display */}
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 backdrop-blur-md">
              <h3 className="font-bold text-white text-base mb-6">Badges & Achievements</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {achievements.map((ach) => {
                  const Icon = ach.icon;
                  const isUnlocked = profile.achievements?.includes(ach.id);
                  return (
                    <div 
                      key={ach.id} 
                      className={`flex flex-col items-center text-center p-5 rounded-2xl border transition-all ${
                        isUnlocked 
                          ? `${ach.color} shadow-lg shadow-zinc-950/20` 
                          : "border-zinc-800/30 bg-zinc-900/10 opacity-30 select-none"
                      }`}
                    >
                      <div className="p-3 rounded-2xl bg-zinc-950/60 shrink-0 mb-3.5">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1 justify-center">
                        {ach.title}
                        {isUnlocked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 fill-emerald-500/10" />}
                      </h4>
                      <p className="text-[10px] text-zinc-400 leading-normal mt-2">{ach.desc}</p>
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
