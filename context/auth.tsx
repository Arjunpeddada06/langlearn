"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile,
  User
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string;
  targetLanguage: string; // 'es', 'fr', 'de', 'ja'
  dailyGoal: number; // 10, 20, 50, 100 XP
  xp: number;
  streak: number;
  lastActive: string | null; // YYYY-MM-DD
  wordsLearned: string[];
  achievements: string[];
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string, language: string, dailyGoal: number) => Promise<void>;
  logout: (guestClean?: boolean) => Promise<void>;
  updateProfileData: (fields: Partial<UserProfile>) => Promise<void>;
  isGuest: boolean;
  startGuestSession: (displayName: string, language: string, dailyGoal: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_GUEST_PROFILE: UserProfile = {
  uid: "guest",
  email: "guest@langlearn.local",
  displayName: "Learner",
  targetLanguage: "es",
  dailyGoal: 20,
  xp: 0,
  streak: 0,
  lastActive: null,
  wordsLearned: [],
  achievements: []
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  // Load guest profile from localStorage
  const loadGuestProfile = () => {
    try {
      const stored = localStorage.getItem("langlearn_guest_profile");
      if (stored) {
        setProfile(JSON.parse(stored));
        setIsGuest(true);
      }
    } catch (e) {
      console.error("Failed to load guest profile", e);
    }
  };

  useEffect(() => {
    // 1. Check if guest session exists first
    const storedGuest = localStorage.getItem("langlearn_guest_profile");
    if (storedGuest) {
      setProfile(JSON.parse(storedGuest));
      setIsGuest(true);
      setLoading(false);
      return;
    }

    // 2. Listen to Firebase auth state
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsGuest(false);
        try {
          // Fetch from Firestore
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setProfile(userDoc.data() as UserProfile);
          } else {
            // Document doesn't exist, create it with default profile
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || "Learner",
              targetLanguage: "es",
              dailyGoal: 20,
              xp: 0,
              streak: 0,
              lastActive: null,
              wordsLearned: [],
              achievements: []
            };
            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile from Firestore:", error);
          // Fallback to local storage or basic profile if Firestore fails (e.g. permission issues or config)
          const fallbackProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || "Learner",
            targetLanguage: "es",
            dailyGoal: 20,
            xp: 0,
            streak: 0,
            lastActive: null,
            wordsLearned: [],
            achievements: []
          };
          setProfile(fallbackProfile);
        }
      } else {
        setUser(null);
        setProfile(null);
        setIsGuest(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      localStorage.removeItem("langlearn_guest_profile");
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signUp = async (
    email: string, 
    password: string, 
    displayName: string, 
    language: string, 
    dailyGoal: number
  ) => {
    setLoading(true);
    try {
      localStorage.removeItem("langlearn_guest_profile");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, { displayName });

      const newProfile: UserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName,
        targetLanguage: language,
        dailyGoal,
        xp: 0,
        streak: 0,
        lastActive: null,
        wordsLearned: [],
        achievements: []
      };

      try {
        await setDoc(doc(db, "users", firebaseUser.uid), newProfile);
      } catch (firestoreError) {
        console.error("Failed to write to Firestore on signup, proceeding with local memory profile:", firestoreError);
      }
      
      setProfile(newProfile);
      setUser(firebaseUser);
      setIsGuest(false);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const startGuestSession = (displayName: string, language: string, dailyGoal: number) => {
    const guestProfile: UserProfile = {
      ...DEFAULT_GUEST_PROFILE,
      displayName: displayName || "Guest Learner",
      targetLanguage: language,
      dailyGoal
    };
    localStorage.setItem("langlearn_guest_profile", JSON.stringify(guestProfile));
    setProfile(guestProfile);
    setIsGuest(true);
    setUser(null);
  };

  const logout = async (guestClean = false) => {
    setLoading(true);
    try {
      if (isGuest || guestClean) {
        localStorage.removeItem("langlearn_guest_profile");
        setProfile(null);
        setIsGuest(false);
      }
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error", error);
    } finally {
      setUser(null);
      setProfile(null);
      setIsGuest(false);
      setLoading(false);
    }
  };

  const updateProfileData = async (fields: Partial<UserProfile>) => {
    if (!profile) return;
    const updatedProfile = { ...profile, ...fields };

    // Check for achievements based on updated profile
    const newAchievements = [...(updatedProfile.achievements || [])];
    
    // Achievement: First steps (any XP > 0)
    if (updatedProfile.xp > 0 && !newAchievements.includes("first_steps")) {
      newAchievements.push("first_steps");
    }
    // Achievement: Vocab Master (10+ words learned)
    if (updatedProfile.wordsLearned.length >= 10 && !newAchievements.includes("vocab_master")) {
      newAchievements.push("vocab_master");
    }
    // Achievement: Daily Streak (Streak >= 3)
    if (updatedProfile.streak >= 3 && !newAchievements.includes("streak_3")) {
      newAchievements.push("streak_3");
    }
    // Achievement: Super Learner (100+ XP)
    if (updatedProfile.xp >= 100 && !newAchievements.includes("super_learner")) {
      newAchievements.push("super_learner");
    }

    updatedProfile.achievements = newAchievements;

    setProfile(updatedProfile);

    if (isGuest) {
      localStorage.setItem("langlearn_guest_profile", JSON.stringify(updatedProfile));
    } else if (user) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, fields);
        // Also update achievements if changed
        if (newAchievements.length !== (profile.achievements || []).length) {
          await updateDoc(userDocRef, { achievements: newAchievements });
        }
      } catch (error) {
        console.error("Failed to update user profile in Firestore, saving locally:", error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      login, 
      signUp, 
      logout, 
      updateProfileData, 
      isGuest, 
      startGuestSession 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
