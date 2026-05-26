"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { 
  BookOpen, 
  MessageSquare, 
  User as UserIcon, 
  LayoutDashboard, 
  LogOut, 
  Flame,
  Award,
  Sparkles
} from "lucide-react";

export const LANGUAGE_MAP: Record<string, { flag: string; name: string }> = {
  es: { flag: "🇪🇸", name: "Spanish" },
  fr: { flag: "🇫🇷", name: "French" },
  de: { flag: "🇩🇪", name: "German" },
  ja: { flag: "🇯🇵", name: "Japanese" }
};

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout } = useAuth();

  if (!profile) return null;

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Vocabulary", href: "/vocabulary", icon: BookOpen },
    { name: "AI Chat Buddy", href: "/chat", icon: MessageSquare },
    { name: "Profile", href: "/profile", icon: UserIcon }
  ];

  const currentLang = LANGUAGE_MAP[profile.targetLanguage] || { flag: "🌐", name: "English" };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed bottom-0 left-0 top-0 hidden w-64 border-r border-zinc-800/50 bg-zinc-950/70 p-6 backdrop-blur-xl md:flex md:flex-col justify-between z-30">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-teal-400 p-2 text-white shadow-lg shadow-violet-500/20 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white bg-clip-text bg-gradient-to-r from-zinc-50 to-zinc-300">
              Langlearn
            </span>
          </Link>

          {/* User Progress Glance */}
          <div className="rounded-2xl border border-zinc-800/40 bg-zinc-900/40 p-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800/50 text-xl">
                {currentLang.flag}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-100">{profile.displayName}</p>
                <p className="text-xs text-zinc-400">Learning {currentLang.name}</p>
              </div>
            </div>
            
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-800/50 pt-3">
              <div className="flex items-center gap-1.5 justify-center rounded-lg bg-zinc-900/60 py-1.5 px-2">
                <Flame className="h-4 w-4 text-orange-500 fill-orange-500" />
                <span className="text-xs font-bold text-orange-400">{profile.streak} d</span>
              </div>
              <div className="flex items-center gap-1.5 justify-center rounded-lg bg-zinc-900/60 py-1.5 px-2">
                <Award className="h-4 w-4 text-teal-400" />
                <span className="text-xs font-bold text-teal-400">{profile.xp} XP</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600/20 to-teal-500/10 text-violet-300 border border-violet-500/20 shadow-md shadow-violet-500/5"
                      : "text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-100 border border-transparent"
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? "text-violet-400" : "text-zinc-400"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer/Logout */}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-zinc-500 hover:bg-red-950/20 hover:text-red-400 hover:border-red-900/20 transition-all duration-200"
        >
          <LogOut className="h-4.5 w-4.5" />
          Log Out
        </button>
      </aside>

      {/* Mobile Top Navigation */}
      <header className="fixed left-0 right-0 top-0 flex h-16 items-center justify-between border-b border-zinc-800/40 bg-zinc-950/80 px-6 backdrop-blur-md z-30 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 to-teal-400 p-1 text-white shadow-md">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-bold text-white tracking-tight">Langlearn</span>
        </Link>
        
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-1 text-xs font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded-full">
            <Flame className="h-3.5 w-3.5 fill-orange-500" />
            <span>{profile.streak}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-teal-400 bg-teal-400/10 px-2 py-1 rounded-full">
            <Award className="h-3.5 w-3.5" />
            <span>{profile.xp} XP</span>
          </div>
          <span className="text-lg">{currentLang.flag}</span>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 flex h-16 border-t border-zinc-800/40 bg-zinc-950/90 px-4 py-2 backdrop-blur-lg z-30 md:hidden justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-medium transition-all ${
                isActive
                  ? "text-violet-400"
                  : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span>{item.name}</span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-medium text-zinc-500 hover:text-red-400"
        >
          <LogOut className="h-5 w-5 mb-1" />
          <span>Exit</span>
        </button>
      </nav>
    </>
  );
};
