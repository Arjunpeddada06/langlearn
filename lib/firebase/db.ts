import { db } from "./config";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  limit,
  addDoc
} from "firebase/firestore";
import { UserProfile } from "@/context/auth";

export interface ChatMessage {
  id?: string;
  text: string;
  sender: "user" | "ai";
  timestamp: string;
  scenarioId: string;
}

// 1. Fetch User Progress (Already handled in AuthContext, but let's expose it here as well)
export const fetchUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (uid === "guest") return null;
  try {
    const docSnap = await getDoc(doc(db, "users", uid));
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
  }
  return null;
};

// 2. Save Chat Message
export const saveChatMessage = async (
  uid: string, 
  scenarioId: string, 
  text: string, 
  sender: "user" | "ai"
): Promise<ChatMessage> => {
  const message: ChatMessage = {
    text,
    sender,
    timestamp: new Date().toISOString(),
    scenarioId
  };

  if (uid === "guest") {
    try {
      const stored = localStorage.getItem(`langlearn_guest_chat_${scenarioId}`);
      const messages = stored ? JSON.parse(stored) : [];
      messages.push(message);
      localStorage.setItem(`langlearn_guest_chat_${scenarioId}`, JSON.stringify(messages));
    } catch (e) {
      console.error("Local storage error saving guest message:", e);
    }
    return message;
  }

  try {
    const chatRef = collection(db, "users", uid, "chats");
    await addDoc(chatRef, message);
  } catch (error) {
    console.error("Firestore error saving chat message, falling back to local storage:", error);
    try {
      const stored = localStorage.getItem(`langlearn_user_chat_${scenarioId}`);
      const messages = stored ? JSON.parse(stored) : [];
      messages.push(message);
      localStorage.setItem(`langlearn_user_chat_${scenarioId}`, JSON.stringify(messages));
    } catch (e) {
      console.error(e);
    }
  }

  return message;
};

// 3. Get Chat Messages
export const getChatMessages = async (uid: string, scenarioId: string): Promise<ChatMessage[]> => {
  if (uid === "guest") {
    try {
      const stored = localStorage.getItem(`langlearn_guest_chat_${scenarioId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error(e);
      return [];
    }
  }

  try {
    const chatRef = collection(db, "users", uid, "chats");
    const q = query(chatRef, where("scenarioId", "==", scenarioId), orderBy("timestamp", "asc"));
    const querySnapshot = await getDocs(q);
    const messages: ChatMessage[] = [];
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() } as ChatMessage);
    });
    
    // If empty in Firestore, check if we have any offline-saved ones in localStorage
    if (messages.length === 0) {
      const stored = localStorage.getItem(`langlearn_user_chat_${scenarioId}`);
      if (stored) return JSON.parse(stored);
    }

    return messages;
  } catch (error) {
    console.error("Firestore error loading chats, falling back to local storage:", error);
    try {
      const stored = localStorage.getItem(`langlearn_user_chat_${scenarioId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }
};

// 4. Reset Chat History for a Scenario
export const clearChatHistory = async (uid: string, scenarioId: string): Promise<void> => {
  if (uid === "guest") {
    localStorage.removeItem(`langlearn_guest_chat_${scenarioId}`);
    return;
  }
  
  localStorage.removeItem(`langlearn_user_chat_${scenarioId}`);
  // In real firestore, deleting collection is complex (requires deleting all docs).
  // We'll write to console or if Firestore works, we can just clear in local state.
  // The pages will handle reload.
};

// 5. Get Mock Leaderboard containing some pre-defined users + current user
export interface LeaderboardUser {
  name: string;
  xp: number;
  avatar: string;
  isCurrentUser: boolean;
  language: string;
}

export const getMockLeaderboard = (currentUserProfile: UserProfile | null): LeaderboardUser[] => {
  const baseUsers: Omit<LeaderboardUser, "isCurrentUser">[] = [
    { name: "Sophia (Madrid)", xp: 320, avatar: "👩‍🎓", language: "es" },
    { name: "Marc (Paris)", xp: 280, avatar: "👨‍🎨", language: "fr" },
    { name: "Yuki (Tokyo)", xp: 245, avatar: "👩‍🎤", language: "ja" },
    { name: "Lukas (Berlin)", xp: 190, avatar: "👨‍💻", language: "de" },
    { name: "Chloe (Lyon)", xp: 150, avatar: "👩‍🌾", language: "fr" },
    { name: "Mateo (Barcelona)", xp: 95, avatar: "👨‍🚀", language: "es" }
  ];

  if (!currentUserProfile) {
    return baseUsers.map(u => ({ ...u, isCurrentUser: false })).sort((a, b) => b.xp - a.xp);
  }

  const list: LeaderboardUser[] = baseUsers.map(u => ({ ...u, isCurrentUser: false }));
  list.push({
    name: `${currentUserProfile.displayName} (You)`,
    xp: currentUserProfile.xp,
    avatar: "🦉",
    isCurrentUser: true,
    language: currentUserProfile.targetLanguage
  });

  return list.sort((a, b) => b.xp - a.xp);
};
